import { createClient } from '@/lib/supabase/server'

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
  postType: 'post' | 'revista'
  coverImageUrl: string | null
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
  postType?: 'post' | 'revista'
): Promise<OfficialPost[]> {
  if (!isSupabaseConfigured()) return []

  try {
    const supabase = await createClient()

    const { data: officials } = await supabase
      .from('sala_creators')
      .select('id, slug, name, publication_name, discipline_id, sala_disciplines(name_es)')
      .eq('is_official', true)

    if (!officials || officials.length === 0) return []

    const byId = new Map(officials.map((o) => [o.id, o]))

    let query = supabase
      .from('sala_posts')
      .select('id, title, excerpt, slug, published_at, read_time_minutes, creator_id, post_type, cover_image_url')
      .in('creator_id', officials.map((o) => o.id))
      .not('published_at', 'is', null)

    if (postType) query = query.eq('post_type', postType)

    const { data: posts } = await query
      .order('published_at', { ascending: false })
      .limit(limit)

    if (!posts || posts.length === 0) return []

    return posts.map((post) => {
      const creator = byId.get(post.creator_id)
      const discipline = creator?.sala_disciplines as { name_es: string } | { name_es: string }[] | null
      const disciplineName = Array.isArray(discipline) ? discipline[0]?.name_es : discipline?.name_es
      return {
        id: post.id,
        title: post.title,
        excerpt: post.excerpt,
        slug: post.slug,
        publishedAt: post.published_at as string,
        readTimeMinutes: post.read_time_minutes,
        creatorSlug: creator?.slug ?? '',
        creatorName: creator?.publication_name ?? creator?.name ?? 'Nebbuler',
        category: disciplineName ?? null,
        postType: (post.post_type as 'post' | 'revista') ?? 'post',
        coverImageUrl: post.cover_image_url ?? null,
      }
    })
  } catch {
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
export async function getFounderColumns(limit = 20): Promise<OfficialPost[]> {
  return fetchOfficialPosts(limit, 'post')
}
