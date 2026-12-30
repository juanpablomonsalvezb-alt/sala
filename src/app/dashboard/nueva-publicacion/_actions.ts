'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { contentToHtml, franjaIssues, parseContent, specialIssues, type AssetInfo, type SpecialContent } from '@/lib/special/content'
import type { FranjaInput, PortadaActiva } from '@/lib/franja'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { sendNewPostNotification } from '@/lib/email'
import {
  isWhatsAppConfigured,
  sendWhatsAppMessage,
  buildNewPostTemplateParams,
  normalizeE164,
} from '@/lib/whatsapp'
import { sanitizeHtml, stripHtml } from '@/lib/sanitize'
import { clampFocus } from '@/lib/cover-focus'
import { validateColumn, type ColumnSource } from '@/lib/column-rules'
import type { Creator, Post } from '@/types/database'

interface CreatePostInput {
  title: string
  content: string
  isFree: boolean
  publish: boolean
  postType?: 'post' | 'revista'
  columnKind?: 'analisis' | 'opinion'
  coverImageUrl?: string | null
  revistaPdf?: { path: string; name: string; size: number } | null
  mentionIds?: string[]
  coverFocus?: { x: number; y: number }
  category?: string | null
  sector?: string | null
  tags?: string[]
  metaDescription?: string | null
  // Columnas completas (entrega 1)
  subtitle?: string
  coverAlt?: string
  summary?: string[]
  factDate?: string
  factDateConfirmed?: boolean
  country?: string
  countriesExtra?: string[]
  sectorsExtra?: string[]
  stage?: string
  sources?: ColumnSource[]
  // Especial Nebbuler
  articleFormat?: 'standard' | 'special'
  specialContent?: unknown
  specialStartupId?: string | null
  replaceHistoria?: boolean
  slug?: string
}

interface UpdatePostInput extends CreatePostInput {
  postId: string
  // Franja de portada: solo al editar, porque un especial nuevo aún no tiene imágenes.
  franja?: FranjaInput
}

interface PostResult {
  error?: string
  postId?: string
  // La columna se guardó, pero la franja de portada no quedó como se pidió.
  aviso?: string
  conflicto?: PortadaActiva
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80)
}

function estimateReadTime(content: string): number {
  const words = stripHtml(content).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

async function getCreatorForUser(userId: string) {
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('sala_creators')
    .select('id, name, slug, publication_name, price_clp, is_official')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) return null
  return data as Pick<Creator, 'id' | 'name' | 'slug' | 'publication_name' | 'price_clp' | 'is_official'> | null
}

// Solo Nebbuler Oficial puede publicar ediciones de la Revista o fijar portada.
// Se revalida acá, no basta con ocultar el control en el cliente.
type SanitizedPostMeta = {
  postType: 'post' | 'revista'
  columnKind: 'analisis' | 'opinion'
  coverImageUrl: string | null
  revistaPdfPath: string | null
  revistaPdfName: string | null
  revistaPdfSize: number | null
}

const EMPTY_REVISTA_PDF = { revistaPdfPath: null, revistaPdfName: null, revistaPdfSize: null }

// El path llega del cliente, así que no se guarda tal cual: tiene que ser un
// PDF dentro de la carpeta del propio usuario, sin saltos de directorio.
function isOwnPdfPath(path: string, userId: string): boolean {
  return (
    path.startsWith(`${userId}/`) &&
    path.endsWith('.pdf') &&
    !path.includes('..') &&
    path.split('/').length === 2
  )
}

function sanitizePostType(
  creator: { is_official?: boolean },
  input: {
    postType?: 'post' | 'revista'
    columnKind?: 'analisis' | 'opinion'
    coverImageUrl?: string | null
    revistaPdf?: { path: string; name: string; size: number } | null
  },
  userId: string
): SanitizedPostMeta {
  if (!creator.is_official) {
    return { postType: 'post', columnKind: 'analisis', coverImageUrl: null, ...EMPTY_REVISTA_PDF }
  }
  const postType = input.postType === 'revista' ? 'revista' : 'post'
  // La opinión solo existe para columnas; una edición de la Revista no la lleva.
  const columnKind = postType === 'post' && input.columnKind === 'opinion' ? 'opinion' : 'analisis'
  const coverImageUrl = input.coverImageUrl?.trim() || null

  // El PDF solo tiene sentido en una edición de la Revista.
  const pdf = postType === 'revista' ? input.revistaPdf : null
  if (!pdf?.path || !isOwnPdfPath(pdf.path, userId)) {
    return { postType, columnKind, coverImageUrl, ...EMPTY_REVISTA_PDF }
  }

  return {
    postType,
    columnKind,
    coverImageUrl,
    revistaPdfPath: pdf.path,
    revistaPdfName: (pdf.name || 'edicion.pdf').slice(0, 200),
    revistaPdfSize: Number.isFinite(pdf.size) && pdf.size > 0 ? Math.round(pdf.size) : null,
  }
}

// Reemplaza las menciones del post. Un fallo acá no tumba el guardado del post.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function saveMentions(db: any, postId: string, mentionIds: string[]) {
  const ids = [...new Set(mentionIds.filter((id) => typeof id === 'string'))].slice(0, 30)
  const { error: delError } = await db.from('sala_post_mentions').delete().eq('post_id', postId)
  if (delError) {
    console.error('Error clearing mentions:', delError)
    return
  }
  if (ids.length === 0) return
  const { error } = await db
    .from('sala_post_mentions')
    .insert(ids.map((company_id) => ({ post_id: postId, company_id })))
  if (error) console.error('Error saving mentions:', error)
}

// ── Puerta de publicación de columnas ─────────────────────────────────────────
// Solo aplica a columnas (no a la Revista) de Nebbuler Oficial. "Guardar
// borrador" nunca pasa por acá; sí al publicar y al guardar una ya publicada.
function cleanList(list: string[] | undefined, max: number): string[] {
  return [...new Set((list ?? []).map((x) => x.trim()).filter(Boolean))].slice(0, max)
}

function cleanSources(sources: ColumnSource[] | undefined): ColumnSource[] {
  return (sources ?? [])
    .filter((s) => s.url?.trim() || s.title?.trim())
    .slice(0, 20)
    .map((s) => ({
      title: (s.title ?? '').trim().slice(0, 300),
      publisher: (s.publisher ?? '').trim().slice(0, 150),
      url: (s.url ?? '').trim().slice(0, 1000),
      sourceDate: /^\d{4}-\d{2}-\d{2}$/.test(s.sourceDate ?? '') ? s.sourceDate : '',
      kind: s.kind,
      isOwn: s.isOwn === true,
      isPublic: s.isPublic !== false,
      internalRef: (s.internalRef ?? '').trim().slice(0, 500),
      consultedAt: /^\d{4}-\d{2}-\d{2}$/.test(s.consultedAt ?? '') ? s.consultedAt : '',
    }))
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function checkPublishGate(db: any, input: CreatePostInput, coverImageUrl: string | null): Promise<string | null> {
  let mentions: { name: string; websiteUrl: string | null }[] = []
  const ids = [...new Set((input.mentionIds ?? []).filter((id) => typeof id === 'string'))].slice(0, 30)
  if (ids.length > 0) {
    const { data } = await db.from('sala_companies').select('name, website_url').in('id', ids)
    mentions = ((data ?? []) as { name: string; website_url: string | null }[]).map((c) => ({
      name: c.name,
      websiteUrl: c.website_url,
    }))
  }
  const summary = (input.summary ?? []).slice(0, 3)
  while (summary.length < 3) summary.push('')
  const issues = validateColumn({
    title: input.title ?? '',
    subtitle: input.subtitle ?? '',
    coverImageUrl: coverImageUrl ?? '',
    coverAlt: input.coverAlt ?? '',
    summary,
    columnKind: input.columnKind === 'opinion' ? 'opinion' : 'analisis',
    factDate: input.factDate ?? '',
    factDateConfirmed: !!input.factDateConfirmed,
    country: input.country ?? '',
    sectorMain: input.sector ?? '',
    sectorsExtra: input.sectorsExtra ?? [],
    stage: input.stage ?? '',
    sources: cleanSources(input.sources),
    mentions,
  })
  if (issues.length === 0) return null
  return `Falta completar la columna: ${issues.map((i) => i.message).join(' ')}`
}

function columnExtraPayload(input: CreatePostInput) {
  const summary = (input.summary ?? []).map((x) => x.trim())
  return {
    subtitle: input.subtitle?.trim() || null,
    cover_alt: input.coverAlt?.trim() || null,
    summary: summary.some(Boolean) ? summary : null,
    fact_date: /^\d{4}-\d{2}-\d{2}$/.test(input.factDate ?? '') ? input.factDate : null,
    fact_date_confirmed: input.factDate ? !!input.factDateConfirmed : null,
    country: input.country?.trim() || null,
    countries_extra: cleanList(input.countriesExtra, 6),
    sectors_extra: cleanList(input.sectorsExtra, 2),
    stage: input.stage?.trim() || null,
  }
}

// Reemplaza las fuentes del post (mismo patrón que las menciones).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function saveSources(db: any, postId: string, sources: ColumnSource[] | undefined) {
  if (!sources) return
  const { error: delError } = await db.from('sala_post_sources').delete().eq('post_id', postId)
  if (delError) {
    console.error('Error clearing sources:', delError)
    return
  }
  const clean = cleanSources(sources)
  if (clean.length === 0) return
  // Los campos nuevos solo se envían si se usan: así una columna normal no depende de ellos.
  const extended = clean.some((s) => s.isOwn || !s.isPublic || s.consultedAt)
  const rows = clean.map((s, i) => ({
    post_id: postId,
    position: i,
    title: s.title,
    publisher: s.publisher || null,
    url: s.url,
    source_date: s.sourceDate || null,
    kind: s.kind,
    ...(extended ? { is_own: s.isOwn, is_public: s.isPublic, consulted_at: s.consultedAt || null } : {}),
  }))
  const { data, error } = await db.from('sala_post_sources').insert(rows).select('id, position')
  if (error) {
    console.error('Error saving sources:', error)
    return
  }
  const notes = ((data ?? []) as { id: string; position: number }[])
    .filter((r) => clean[r.position]?.internalRef)
    .map((r) => ({ source_id: r.id, internal_ref: clean[r.position].internalRef }))
  if (notes.length === 0) return
  const { error: noteError } = await db.from('sala_post_source_notes').insert(notes)
  if (noteError) console.error('Error saving source notes:', noteError)
}

// ── Especial Nebbuler ────────────────────────────────────────────────────────
// El texto del especial (para extracto, búsqueda y RSS) se deriva de sus bloques.
function prepareSpecial(creator: { is_official?: boolean }, input: CreatePostInput): { content?: SpecialContent; error?: string } {
  if (input.articleFormat !== 'special') return {}
  if (!creator.is_official) return { error: 'Solo Nebbuler puede crear especiales.' }
  const content = parseContent(input.specialContent)
  return content ? { content } : { error: 'El contenido del especial no es válido. Recarga la página e inténtalo de nuevo.' }
}

const specialPayload = (content: SpecialContent, input: CreatePostInput) => ({
  article_format: 'special',
  special_content: content,
  special_startup_id: /^[0-9a-f-]{36}$/.test(input.specialStartupId ?? '') ? input.specialStartupId : null,
  replace_historia: !!input.replaceHistoria,
})

// Todo lo que llega al público fuera de los bloques. internalRef no: nunca se publica.
const editorialFields = (i: CreatePostInput) => [
  i.title, i.subtitle, i.summary, i.coverAlt, i.metaDescription, i.tags, i.slug,
  (i.sources ?? []).filter((s) => s.isPublic !== false).map((s) => [s.title, s.publisher]),
]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function specialGate(db: any, postId: string | null, content: SpecialContent, input: CreatePostInput): Promise<string | null> {
  const { data } = postId
    ? await db.from('sala_post_assets').select('id, credit, permission').eq('post_id', postId)
    : { data: [] }
  const issues = specialIssues(content, (data ?? []) as AssetInfo[], { coverUrl: input.coverImageUrl, fields: editorialFields(input) })
  return issues.length ? `Pendiente para publicar: ${issues.join(' ')}` : null
}

// Guarda la decisión de la franja con la sesión del editor: la base comprueba permisos,
// formato y que nadie haya cambiado el destacado entre medio.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function saveFranja(db: any, postId: string, franja: FranjaInput): Promise<{ error?: string; conflicto?: PortadaActiva }> {
  const { data, error } = await db.rpc('sala_portada_definir', {
    p_post: postId,
    p_activar: franja.activar === true,
    p_esperado: /^[0-9a-f-]{36}$/.test(franja.esperado ?? '') ? franja.esperado : null,
  })
  if (error) {
    console.error('Error saving franja:', error)
    return { error: error.code === 'PGRST202' ? 'Falta aplicar la migración de la franja de portada en la base de datos.' : 'No se pudo guardar la franja de portada.' }
  }
  if (data?.estado === 'conflicto') return { conflicto: { id: data.actual_id, titulo: data.actual_titulo } }
  return {}
}

export async function createPost(input: CreatePostInput): Promise<PostResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No estás autenticado. Por favor, inicia sesión.' }

  // Validación de slug — un título solo de símbolos/emojis no genera slug válido
  const baseSlug = slugify(input.title)
  if (!baseSlug) {
    return { error: 'El título debe contener al menos una letra o número.' }
  }

  const creator = await getCreatorForUser(user.id)
  if (!creator) return { error: 'No tienes un perfil de creador. Configura tu sala primero.' }

  const special = prepareSpecial(creator, input)
  if (special.error) return { error: special.error }
  const safeHtml = sanitizeHtml(special.content ? contentToHtml(special.content) : input.content)
  const excerpt = stripHtml(safeHtml).slice(0, 200)
  // Un especial usa el slug que se le pida; una columna mantiene el sufijo de siempre.
  const uniqueSlug = (special.content && slugify(input.slug ?? '')) || `${baseSlug}-${Date.now().toString(36)}`
  const { postType, columnKind, coverImageUrl, revistaPdfPath, revistaPdfName, revistaPdfSize } =
    sanitizePostType(creator, input, user.id)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabaseAny = supabase as any
  const gated = !!creator.is_official && postType === 'post' && input.publish
  if (gated) {
    const gateError = await checkPublishGate(supabaseAny, input, coverImageUrl)
    if (gateError) return { error: gateError }
  }
  if (special.content && input.publish) {
    const specialError = await specialGate(supabaseAny, null, special.content, input)
    if (specialError) return { error: specialError }
  }
  const basePayload = {
    creator_id: creator.id,
    title: input.title.slice(0, 200),
    content: safeHtml,
    excerpt,
    is_free: special.content ? true : input.isFree,
    slug: uniqueSlug,
    ...(special.content ? specialPayload(special.content, input) : {}),
    read_time_minutes: estimateReadTime(safeHtml),
    published_at: input.publish ? new Date().toISOString() : null,
    post_type: postType,
    column_kind: columnKind,
    cover_image_url: coverImageUrl,
    cover_focus_x: clampFocus(input.coverFocus?.x, 50),
    cover_focus_y: clampFocus(input.coverFocus?.y, 0),
    revista_pdf_path: revistaPdfPath,
    revista_pdf_name: revistaPdfName,
    revista_pdf_size: revistaPdfSize,
  }
  const seoPayload = {
    category: input.category?.trim() || null,
    sector: input.sector?.trim() || null,
    tags: input.tags ?? [],
    meta_description: input.metaDescription?.trim() || input.subtitle?.trim() || null,
    ...columnExtraPayload(input),
  }
  let { data: postRaw, error: insertError } = await supabaseAny
    .from('sala_posts')
    .insert({ ...basePayload, ...seoPayload })
    .select('id')
    .single()

  // Si la migración de category/sector/tags/meta_description todavía no se
  // aplicó (42703 = columna inexistente), reintenta sin esos campos en vez
  // de romper la publicación entera.
  if (insertError?.code === '23505') return { error: 'Ya tienes una publicación con ese slug.' }
  if ((insertError?.code === '42703' || insertError?.code === 'PGRST204') && special.content) {
    return { error: 'Falta aplicar la migración de especiales en la base de datos.' }
  }
  if (insertError?.code === '42703' && gated) {
    return { error: 'Falta aplicar la migración de columnas completas en la base de datos.' }
  }
  if (insertError?.code === '42703') {
    ;({ data: postRaw, error: insertError } = await supabaseAny
      .from('sala_posts')
      .insert(basePayload)
      .select('id')
      .single())
  }

  const post = postRaw as Pick<Post, 'id'> | null

  if (insertError) {
    console.error('Error inserting post:', insertError)
    return { error: 'Error al guardar la publicación. Inténtalo de nuevo.' }
  }

  if (post && input.mentionIds) {
    await saveMentions(supabaseAny, post.id, input.mentionIds)
  }
  if (post) await saveSources(supabaseAny, post.id, input.sources)

  if (input.publish && post) {
    await notifySubscribers({
      creatorId: creator.id,
      creatorName: creator.name,
      creatorSlug: creator.slug,
      publicationName: creator.publication_name ?? creator.name,
      postTitle: input.title,
      postExcerpt: excerpt,
      postSlug: uniqueSlug,
      isFree: input.isFree,
      price_clp: creator.price_clp ?? 14990,
    })

    // Notificar IndexNow (indexación instantánea en Bing/Google) — fire and forget
    const postUrl = `https://nebbuler.com/${creator.slug}/${uniqueSlug}`
    fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? 'https://nebbuler.com'}/api/indexnow`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ urls: [postUrl, `https://nebbuler.com/${creator.slug}`] }),
    }).catch(() => {})
  }

  if (input.publish) redirect('/dashboard')
  return { postId: post?.id }
}

export async function updatePost(input: UpdatePostInput): Promise<PostResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No estás autenticado.' }

  if (!slugify(input.title)) {
    return { error: 'El título debe contener al menos una letra o número.' }
  }

  const creator = await getCreatorForUser(user.id)
  if (!creator) return { error: 'No tienes un perfil de creador.' }

  const special = prepareSpecial(creator, input)
  if (special.error) return { error: special.error }
  const safeHtml = sanitizeHtml(special.content ? contentToHtml(special.content) : input.content)
  const excerpt = stripHtml(safeHtml).slice(0, 200)
  const { postType, columnKind, coverImageUrl, revistaPdfPath, revistaPdfName, revistaPdfSize } =
    sanitizePostType(creator, input, user.id)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabaseAny = supabase as any

  // Leer el post para saber si ya estaba publicado
  const { data: existingRaw } = await supabaseAny
    .from('sala_posts')
    .select('id, slug, published_at, special_content')
    .eq('id', input.postId)
    .eq('creator_id', creator.id)
    .single()

  const existing = existingRaw as { id: string; slug: string; published_at: string | null; special_content: { blocks?: unknown[] } | null } | null
  if (!existing) return { error: 'Publicación no encontrada.' }
  // El editor abre vacío lo que no entiende: guardar encima borraría el reportaje.
  if (special.content && existing.special_content?.blocks?.length && !parseContent(existing.special_content)) {
    return { error: 'Este especial tiene bloques que esta versión del sitio no reconoce. No se guardó nada.' }
  }

  const wasPublished = !!existing.published_at
  const willPublish = input.publish

  // Se exige completitud al publicar y al volver a guardar una columna ya publicada.
  const gated = !!creator.is_official && postType === 'post' && (willPublish || wasPublished)
  if (gated) {
    const gateError = await checkPublishGate(supabaseAny, input, coverImageUrl)
    if (gateError) return { error: gateError }
  }
  if (special.content && (willPublish || wasPublished)) {
    const specialError = await specialGate(supabaseAny, existing.id, special.content, input)
    if (specialError) return { error: specialError }
  }
  const franja = special.content ? input.franja : undefined
  let franjaFalta = ''
  if (special.content && franja?.activar) {
    const { data } = await supabaseAny.from('sala_post_assets').select('id, credit, permission').eq('post_id', existing.id)
    franjaFalta = franjaIssues(special.content, (data ?? []) as AssetInfo[]).join(' ')
    if (franjaFalta && willPublish) return { error: `Para mostrarlo en la franja de portada: ${franjaFalta}` }
  }
  // Antes de publicar: la base aplica la decisión en el mismo paso en que se publica.
  if (franja?.cambio && !franjaFalta && !wasPublished) {
    const saved = await saveFranja(supabaseAny, existing.id, franja)
    if (saved.error && willPublish) return { error: `${saved.error} No se publicó.` }
    if (saved.error) franjaFalta = saved.error
  }
  // El slug solo se cambia mientras es borrador: después ya hay enlaces repartidos.
  const newSlug = special.content && !wasPublished ? slugify(input.slug ?? '') : ''
  const slug = newSlug || existing.slug

  const updatePayload: Record<string, unknown> = {
    title: input.title.slice(0, 200),
    content: safeHtml,
    excerpt,
    is_free: special.content ? true : input.isFree,
    ...(special.content ? { ...specialPayload(special.content, input), slug } : {}),
    read_time_minutes: estimateReadTime(safeHtml),
    post_type: postType,
    column_kind: columnKind,
    cover_image_url: coverImageUrl,
    cover_focus_x: clampFocus(input.coverFocus?.x, 50),
    cover_focus_y: clampFocus(input.coverFocus?.y, 0),
    revista_pdf_path: revistaPdfPath,
    revista_pdf_name: revistaPdfName,
    revista_pdf_size: revistaPdfSize,
    category: input.category?.trim() || null,
    sector: input.sector?.trim() || null,
    tags: input.tags ?? [],
    meta_description: input.metaDescription?.trim() || input.subtitle?.trim() || null,
    ...columnExtraPayload(input),
  }
  // Solo establecer published_at la primera vez que se publica
  if (!wasPublished && willPublish) {
    updatePayload.published_at = new Date().toISOString()
  }

  let { error: updateError } = await supabaseAny
    .from('sala_posts')
    .update(updatePayload)
    .eq('id', input.postId)
    .eq('creator_id', creator.id)

  // Mismo reintento que en createPost: si la migración de category/sector/
  // tags/meta_description todavía no se aplicó, actualiza sin esos campos.
  if (updateError?.code === '23505') return { error: 'Ya tienes una publicación con ese slug.' }
  if ((updateError?.code === '42703' || updateError?.code === 'PGRST204') && special.content) {
    return { error: 'Falta aplicar la migración de especiales en la base de datos.' }
  }
  if (updateError?.code === '42703' && gated) {
    return { error: 'Falta aplicar la migración de columnas completas en la base de datos.' }
  }
  if (updateError?.code === '42703') {
    const {
      category: _c, sector: _s, tags: _t, meta_description: _m,
      subtitle: _1, cover_alt: _2, summary: _3, fact_date: _4, fact_date_confirmed: _5,
      country: _6, countries_extra: _7, sectors_extra: _8, stage: _9,
      ...payloadWithoutSeo
    } = updatePayload
    ;({ error: updateError } = await supabaseAny
      .from('sala_posts')
      .update(payloadWithoutSeo)
      .eq('id', input.postId)
      .eq('creator_id', creator.id))
  }

  if (updateError) {
    console.error('Error updating post:', updateError)
    return { error: 'Error al actualizar la publicación.' }
  }

  if (input.mentionIds) {
    await saveMentions(supabaseAny, input.postId, input.mentionIds)
  }
  await saveSources(supabaseAny, input.postId, input.sources)
  let conflicto: PortadaActiva | undefined
  if (franja?.cambio && !franjaFalta && wasPublished) {
    const saved = await saveFranja(supabaseAny, existing.id, franja)
    franjaFalta = saved.error ?? ''
    conflicto = saved.conflicto
  }
  if (special.content) revalidatePath('/dashboard/publicaciones')
  if (willPublish || wasPublished) {
    revalidatePath('/')
    revalidatePath(`/${creator.slug}/${slug}`)
    if (special.content) for (const path of ['/columnas', '/rss.xml', '/sitemap.xml', '/sitemap-news.xml']) revalidatePath(path)
  }

  // Notificar solo si recién pasó a publicada
  if (!wasPublished && willPublish) {
    await notifySubscribers({
      creatorId: creator.id,
      creatorName: creator.name,
      creatorSlug: creator.slug,
      publicationName: creator.publication_name ?? creator.name,
      postTitle: input.title,
      postExcerpt: excerpt,
      postSlug: slug,
      isFree: input.isFree,
      price_clp: creator.price_clp ?? 14990,
    })

    // Notificar IndexNow — fire and forget
    const postUrl = `https://nebbuler.com/${creator.slug}/${slug}`
    fetch(`${process.env.NEXT_PUBLIC_APP_URL ?? 'https://nebbuler.com'}/api/indexnow`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ urls: [postUrl, `https://nebbuler.com/${creator.slug}`] }),
    }).catch(() => {})
  }

  if (conflicto) return { postId: existing.id, conflicto }
  if (willPublish && !franjaFalta) {
    // Si otro especial ocupó la franja mientras tanto, se publicó sin sustituirlo: el listado lo avisa.
    const { data: pendiente } = special.content
      ? await supabaseAny.from('sala_portada_pendiente').select('requiere_confirmacion').eq('post_id', existing.id).maybeSingle()
      : { data: null }
    redirect(pendiente?.requiere_confirmacion ? '/dashboard/publicaciones' : '/dashboard')
  }
  return { postId: existing.id, ...(franjaFalta ? { aviso: `Contenido guardado. La franja de portada no: ${franjaFalta}` } : {}) }
}

export async function extractViralQuotes(
  postId: string,
  content: string,
  creatorName: string
): Promise<{ quotes: string[] }> {
  // Verificar que hay sesión activa
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { quotes: [] }

  // Extraer texto plano del HTML — seguro para la IA
  const plainText = content
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 3000)

  if (plainText.length < 100) return { quotes: [] }

  // Intentar con Anthropic SDK si está disponible
  try {
    const Anthropic = (await import('@anthropic-ai/sdk')).default
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: `Eres un experto en marketing de contenido. Del siguiente análisis profesional, extrae las 3 frases más citables: las más contundentes, sorprendentes o que generen más curiosidad. Cada frase debe tener entre 60 y 200 caracteres y ser una idea completa por sí sola.

Devuelve SOLO las 3 frases, una por línea, sin numeración, sin comillas, sin explicaciones.

Texto:
${plainText}`,
      }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const quotes = text
      .split('\n')
      .map(q => q.trim())
      .filter(q => q.length > 20)
      .slice(0, 3)
    return { quotes }
  } catch {
    // Fallback: extraer oraciones largas manualmente
    const sentences = plainText
      .split(/[.!?]/)
      .map(s => s.trim())
      .filter(s => s.length >= 60 && s.length <= 200)
      .slice(0, 3)
    return { quotes: sentences }
  }
}

async function notifySubscribers(args: {
  creatorId: string
  creatorName: string
  creatorSlug: string
  publicationName: string
  postTitle: string
  postExcerpt: string
  postSlug: string
  isFree: boolean
  price_clp: number
}) {
  try {
    const serviceClient = createServiceClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const serviceAny = serviceClient as any

    // Cargar suscripciones activas con preferencia y datos de canal
    const { data: subscriptions } = await serviceAny
      .from('sala_subscriptions')
      .select(
        'subscriber_id, channel_preference, sala_profiles!inner ( email, phone_number, phone_verified )'
      )
      .eq('creator_id', args.creatorId)
      .eq('status', 'active')

    type Row = {
      subscriber_id: string
      channel_preference: 'email' | 'whatsapp' | 'both' | null
      sala_profiles: {
        email: string | null
        phone_number: string | null
        phone_verified: boolean | null
      } | null
    }

    const rows = (subscriptions as Row[] | null) ?? []
    if (rows.length === 0) return

    const emailRecipients: string[] = []
    const whatsappRecipients: { subscriber_id: string; phone: string }[] = []

    for (const r of rows) {
      const pref = r.channel_preference ?? 'email'
      const profile = r.sala_profiles
      if (!profile) continue
      const wantEmail = pref === 'email' || pref === 'both'
      const wantWa = pref === 'whatsapp' || pref === 'both'

      let waOk = false
      if (wantWa && profile.phone_number && profile.phone_verified) {
        const norm = normalizeE164(profile.phone_number)
        if (norm) {
          whatsappRecipients.push({ subscriber_id: r.subscriber_id, phone: norm })
          waOk = true
        }
      }
      // Fallback: si pidió solo whatsapp pero no tiene phone verificado, usar email
      if (wantEmail || (wantWa && !waOk)) {
        if (profile.email) emailRecipients.push(profile.email)
      }
    }

    // ── Email (canal principal) ─────────────────────────────────────────
    if (emailRecipients.length > 0) {
      await sendNewPostNotification({
        subscriberEmails: emailRecipients,
        creatorName: args.creatorName,
        creatorSlug: args.creatorSlug,
        publicationName: args.publicationName,
        postTitle: args.postTitle,
        postExcerpt: args.postExcerpt,
        postSlug: args.postSlug,
        isFree: args.isFree,
        creatorId: args.creatorId,
        price_clp: args.price_clp,
      })
    }

    // ── WhatsApp (stub-safe: si no hay token, se omite con warning) ────
    if (whatsappRecipients.length > 0 && isWhatsAppConfigured()) {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://nebbuler.com'
      const postUrl = `${baseUrl}/${args.creatorSlug}/${args.postSlug}`
      const unsubUrl = `${baseUrl}/dashboard/preferencias`
      const templateName =
        process.env.WHATSAPP_TEMPLATE_NEW_POST ?? 'nuevo_post_es'

      for (const w of whatsappRecipients) {
        const params = buildNewPostTemplateParams({
          creatorName: args.creatorName,
          postTitle: args.postTitle.slice(0, 60),
          postUrl,
          unsubscribeUrl: unsubUrl,
        })
        try {
          const res = await sendWhatsAppMessage({
            to: w.phone,
            templateName,
            params,
            language: 'es',
          })
          try {
            await serviceAny.from('sala_notification_log').insert({
              subscriber_id: w.subscriber_id,
              creator_id: args.creatorId,
              channel: 'whatsapp',
              status: res.ok ? 'sent' : 'failed',
              provider_id: res.messageId ?? null,
              error: res.ok ? null : (res.error ?? 'unknown').slice(0, 240),
            })
          } catch {
            /* log failure non-fatal */
          }
        } catch (err) {
          console.error('[notifySubscribers:wa] exception:', (err as Error).message)
        }
      }
    } else if (whatsappRecipients.length > 0) {
      console.warn(
        '[notifySubscribers] WhatsApp no configurado — %d skipped',
        whatsappRecipients.length
      )
    }
  } catch (err) {
    console.error('[notifySubscribers] error:', err)
  }
}
