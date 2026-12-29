import { createClient } from '@/lib/supabase/server'
import NuevaPublicacionClient from './_components/NuevaPublicacionClient'
import { COMPANY_COLUMNS, toMentionCompany, type MentionCompany } from '@/lib/mentions'
import { clampFocus } from '@/lib/cover-focus'
import { parseContent, type SpecialContent } from '@/lib/special/content'
import { listAssets, type Asset } from './_asset-actions'
import { getFranjaAdmin, type FranjaAdmin } from '@/lib/franja'
import type { ProtagonistOption } from './_components/special/SpecialEditor'

type PostInitial = {
  id: string
  title: string
  content: string
  isFree: boolean
  isPublished: boolean
  postType: 'post' | 'revista'
  columnKind: 'analisis' | 'opinion'
  coverImageUrl: string | null
  revistaPdfPath: string | null
  revistaPdfName: string | null
  revistaPdfSize: number | null
  mentions: MentionCompany[]
  coverFocusX: number
  coverFocusY: number
  category: string | null
  sector: string | null
  tags: string[]
  metaDescription: string | null
  subtitle: string | null
  coverAlt: string | null
  summary: string[] | null
  factDate: string | null
  factDateConfirmed: boolean | null
  country: string | null
  countriesExtra: string[] | null
  sectorsExtra: string[] | null
  stage: string | null
  sources: { title: string; publisher: string; url: string; sourceDate: string; kind: 'primaria' | 'prensa' | 'dato' | 'declarado'; isOwn?: boolean; isPublic?: boolean; internalRef?: string; consultedAt?: string }[]
  articleFormat?: 'standard' | 'special'
  specialContent?: SpecialContent | null
  specialStartupId?: string | null
  replaceHistoria?: boolean
  slug?: string
}

export default async function NuevaPublicacionPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>
}) {
  const { edit } = await searchParams

  let initial: PostInitial | null = null
  let isOfficial = false
  let companies: MentionCompany[] = []
  let startups: ProtagonistOption[] = []
  let assets: Asset[] = []
  let franja: FranjaAdmin | null = null

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any
    const { data: creator } = await db
      .from('sala_creators')
      .select('id, is_official')
      .eq('user_id', user.id)
      .maybeSingle()

    isOfficial = !!creator?.is_official

    if (isOfficial) {
      const { data: companyRows } = await db
        .from('sala_companies')
        .select(COMPANY_COLUMNS)
        .order('name', { ascending: true })
      companies = (companyRows ?? []).map(toMentionCompany)
      const { data: cards } = await db.from('sala_startups_seguidas').select('id, nombre, historia_path').order('orden')
      startups = ((cards ?? []) as { id: string; nombre: string; historia_path: string | null }[])
        .map((c) => ({ id: c.id, nombre: c.nombre, historiaPath: c.historia_path }))
    }

    if (edit && creator) {
      const BASE_EDIT_COLUMNS =
        'id, title, content, is_free, published_at, post_type, column_kind, cover_image_url, cover_focus_x, cover_focus_y, revista_pdf_path, revista_pdf_name, revista_pdf_size'
      let { data: post, error: postError } = await db
        .from('sala_posts')
        .select(`${BASE_EDIT_COLUMNS}, category, sector, tags, meta_description, subtitle, cover_alt, summary, fact_date, fact_date_confirmed, country, countries_extra, sectors_extra, stage`)
        .eq('id', edit)
        .eq('creator_id', creator.id)
        .maybeSingle()

      // Si la migración de category/sector/tags/meta_description (o la de
      // columnas completas) todavía no se aplicó (42703 = columna inexistente), reintenta sin ellas.
      if (postError?.code === '42703') {
        ;({ data: post } = await db
          .from('sala_posts')
          .select(BASE_EDIT_COLUMNS)
          .eq('id', edit)
          .eq('creator_id', creator.id)
          .maybeSingle())
      }

      if (post) {
        const { data: mentionRows } = await db
          .from('sala_post_mentions')
          .select(`sala_companies(${COMPANY_COLUMNS})`)
          .eq('post_id', post.id)
        const mentions: MentionCompany[] = (mentionRows ?? [])
          .map((r: { sala_companies: unknown }) => r.sala_companies)
          .filter(Boolean)
          .map(toMentionCompany)

        // Con la migración de especiales hay más campos; sin ella se leen los de siempre.
        type SourceRow = { id: string; title: string; publisher: string | null; url: string; source_date: string | null; kind: 'primaria' | 'prensa' | 'dato' | 'declarado'; is_own?: boolean; is_public?: boolean; consulted_at?: string | null }
        const readSources = (columns: string) => db.from('sala_post_sources').select(columns).eq('post_id', post.id).order('position', { ascending: true })
        let { data: sourceRows, error: sourceError } = await readSources('id, title, publisher, url, source_date, kind, is_own, is_public, consulted_at')
        if (sourceError) ({ data: sourceRows } = await readSources('id, title, publisher, url, source_date, kind'))
        const rows = (sourceRows ?? []) as SourceRow[]
        const notes = new Map<string, string>()
        if (rows.length) {
          const { data: noteRows } = await db.from('sala_post_source_notes').select('source_id, internal_ref').in('source_id', rows.map((r) => r.id))
          for (const n of (noteRows ?? []) as { source_id: string; internal_ref: string }[]) notes.set(n.source_id, n.internal_ref)
        }
        const sources = rows.map((r) => ({
          title: r.title, publisher: r.publisher ?? '', url: r.url, sourceDate: r.source_date ?? '', kind: r.kind,
          isOwn: !!r.is_own, isPublic: r.is_public !== false, consultedAt: r.consulted_at ?? '', internalRef: notes.get(r.id) ?? '',
        }))

        const { data: special } = await db
          .from('sala_posts')
          .select('article_format, special_content, special_startup_id, replace_historia, slug')
          .eq('id', post.id)
          .maybeSingle()
        if (special?.article_format === 'special') {
          assets = await listAssets(post.id)
          franja = await getFranjaAdmin(db)
        }

        initial = {
          id: post.id,
          title: post.title ?? '',
          content: post.content ?? '',
          isFree: !!post.is_free,
          isPublished: !!post.published_at,
          postType: post.post_type === 'revista' ? 'revista' : 'post',
          columnKind: post.column_kind === 'opinion' ? 'opinion' : 'analisis',
          coverImageUrl: post.cover_image_url ?? null,
          revistaPdfPath: post.revista_pdf_path ?? null,
          revistaPdfName: post.revista_pdf_name ?? null,
          revistaPdfSize: post.revista_pdf_size ?? null,
          mentions,
          coverFocusX: clampFocus(post.cover_focus_x, 50),
          coverFocusY: clampFocus(post.cover_focus_y, 0),
          category: post.category ?? null,
          sector: post.sector ?? null,
          tags: post.tags ?? [],
          metaDescription: post.meta_description ?? null,
          subtitle: post.subtitle ?? null,
          coverAlt: post.cover_alt ?? null,
          summary: post.summary ?? null,
          factDate: post.fact_date ?? null,
          factDateConfirmed: post.fact_date_confirmed ?? null,
          country: post.country ?? null,
          countriesExtra: post.countries_extra ?? null,
          sectorsExtra: post.sectors_extra ?? null,
          stage: post.stage ?? null,
          sources,
          articleFormat: special?.article_format === 'special' ? 'special' : 'standard',
          specialContent: parseContent(special?.special_content),
          specialStartupId: special?.special_startup_id ?? null,
          replaceHistoria: !!special?.replace_historia,
          slug: special?.slug ?? '',
        }
      }
    }
  }

  return <NuevaPublicacionClient key={initial?.id ?? 'nueva'} initial={initial} isOfficial={isOfficial} companies={companies} startups={startups} assets={assets} franja={franja} />
}
