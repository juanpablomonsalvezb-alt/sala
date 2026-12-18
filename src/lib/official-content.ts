import { createClient } from '@/lib/supabase/server'
import { clampFocus } from '@/lib/cover-focus'

export type OfficialPost = {
  id: string
  title: string
  excerpt: string | null
  slug: string
  publishedAt: string
  readTimeMinutes: number
  creatorSlug: string
  creatorName: string
  category: string | null
  sector: string | null
  tags: string[]
  metaDescription: string | null
  postType: 'post' | 'revista'
  columnKind: 'analisis' | 'opinion'
  coverImageUrl: string | null
  coverFocusX: number
  coverFocusY: number
}

function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
  return (
    !url.includes('placeholder') &&
    url.startsWith('https://') &&
    !key.includes('placeholder') &&
    key.length > 20
  )
}

async function fetchOfficialPosts(
  limit: number,
  postType?: 'post' | 'revista',
  columnKind?: 'analisis' | 'opinion'
): Promise<OfficialPost[]> {
  if (!isSupabaseConfigured()) return []

  try {
    const supabase = await createClient()

    // Nota: no se usa el embed `sala_disciplines(name_es)` — la FK
    // sala_creators.discipline_id → sala_disciplines nunca se aplicó como
    // constraint real en la base (solo vive en schema.sql de referencia), así
    // que PostgREST no reconoce la relación y el select entero fallaba con
    // PGRST200, vaciando silenciosamente toda la portada (bug encontrado el
    // 2026-10-18).
    const { data: officials, error: officialsError } = await supabase
      .from('sala_creators')
      .select('id, slug, name, publication_name')
      .eq('is_official', true)

    if (officialsError) {
      console.error('[official-content] fetchOfficialPosts officials query failed:', officialsError)
      return []
    }
    if (!officials || officials.length === 0) return []

    const byId = new Map(officials.map((o) => [o.id, o]))

    const BASE_COLUMNS =
      'id, title, excerpt, slug, published_at, read_time_minutes, creator_id, post_type, cover_image_url, cover_focus_x, cover_focus_y'
    const runQuery = (columns: string) => {
      let query = supabase
        .from('sala_posts')
        .select(columns)
        .in('creator_id', officials.map((o) => o.id))
        .not('published_at', 'is', null)
      if (postType) query = query.eq('post_type', postType)
      if (columnKind) query = query.eq('column_kind', columnKind)
      return query.order('published_at', { ascending: false }).limit(limit)
    }

    // Si la migración de column_kind y/o la de category/sector/tags/meta_description
    // todavía no se aplicó (42703 = columna inexistente), se reintenta con menos
    // columnas en vez de vaciar la portada — mismo tipo de falla silenciosa que
    // el bug PGRST200 del 2026-10-18.
    const SEO_COLUMNS = ', category, sector, tags, meta_description'
    let { data: posts, error: postsError } = await runQuery(`${BASE_COLUMNS}, column_kind${SEO_COLUMNS}`)
    if (postsError?.code === '42703') {
      ;({ data: posts, error: postsError } = await runQuery(`${BASE_COLUMNS}, column_kind`))
    }
    if (postsError?.code === '42703') {
      if (columnKind === 'opinion') return []
      columnKind = undefined
      ;({ data: posts, error: postsError } = await runQuery(BASE_COLUMNS))
    }

    if (postsError) {
      console.error('[official-content] fetchOfficialPosts posts query failed:', postsError)
      return []
    }
    if (!posts || posts.length === 0) return []

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (posts as any[]).map((post) => {
      const creator = byId.get(post.creator_id)
      return {
        id: post.id,
        title: post.title,
        excerpt: post.excerpt,
        slug: post.slug,
        publishedAt: post.published_at as string,
        readTimeMinutes: post.read_time_minutes,
        creatorSlug: creator?.slug ?? '',
        creatorName: creator?.publication_name ?? creator?.name ?? 'Nebbuler',
        category: post.category ?? null,
        sector: post.sector ?? null,
        tags: post.tags ?? [],
        metaDescription: post.meta_description ?? null,
        postType: (post.post_type as 'post' | 'revista') ?? 'post',
        columnKind: post.column_kind === 'opinion' ? 'opinion' : 'analisis',
        coverImageUrl: post.cover_image_url ?? null,
        coverFocusX: clampFocus(post.cover_focus_x, 50),
        coverFocusY: clampFocus(post.cover_focus_y, 0),
      }
    })
  } catch (err) {
    console.error('[official-content] fetchOfficialPosts unexpected error:', err)
    return []
  }
}

// Contenido de "primera plana": lo que publican las cuentas oficiales de
// Nebbuler (sala_creators.is_official = true). Si no hay ninguna publicación
// todavía, la home cae de vuelta al hero estático — ver src/app/page.tsx.
export async function getOfficialPosts(limit = 4): Promise<OfficialPost[]> {
  return fetchOfficialPosts(limit)
}

// Solo las ediciones semanales de la Revista (post_type = 'revista') — usado en /revista.
export async function getRevistaEditions(limit = 20): Promise<OfficialPost[]> {
  return fetchOfficialPosts(limit, 'revista')
}

// Solo las columnas regulares (post_type = 'post'), sin las ediciones de la Revista — usado en /columnas.
// `kind` filtra por formato: análisis (noticias/análisis) u opinión del fundador.
export async function getFounderColumns(
  limit = 20,
  kind?: 'analisis' | 'opinion'
): Promise<OfficialPost[]> {
  return fetchOfficialPosts(limit, 'post', kind)
}
