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

// Contenido de "primera plana": lo que publican las cuentas oficiales de
// Nebbuler (sala_creators.is_official = true). Si no hay ninguna publicación
// todavía, la home cae de vuelta al hero estático — ver src/app/page.tsx.
export async function getOfficialPosts(limit = 4): Promise<OfficialPost[]> {
  if (!isSupabaseConfigured()) return []

  try {
    const supabase = await createClient()

    const { data: officials } = await supabase
      .from('sala_creators')
      .select('id, slug, name, publication_name, discipline_name_es')
      .eq('is_official', true)

    if (!officials || officials.length === 0) return []

    const byId = new Map(officials.map((o) => [o.id, o]))

    const { data: posts } = await supabase
      .from('sala_posts')
      .select('id, title, excerpt, slug, published_at, read_time_minutes, creator_id')
      .in('creator_id', officials.map((o) => o.id))
      .not('published_at', 'is', null)
      .order('published_at', { ascending: false })
      .limit(limit)

    if (!posts || posts.length === 0) return []

    return posts.map((post) => {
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
        category: creator?.discipline_name_es ?? null,
      }
    })
  } catch {
    return []
  }
}
