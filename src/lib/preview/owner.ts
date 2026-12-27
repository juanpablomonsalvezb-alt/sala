import { createClient } from '@/lib/supabase/server'

/** La columna, solo si quien tiene la sesión es su autor. Usa su sesión: aplica RLS. */
export async function requireOwnPost(postId: string) {
  if (!/^[0-9a-f-]{36}$/.test(postId)) return null
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const { data: creator } = await db.from('sala_creators').select('id, slug, is_official').eq('user_id', user.id).maybeSingle()
  if (!creator) return null
  const { data: post } = await db.from('sala_posts')
    .select('id, title, slug, published_at, article_format').eq('id', postId).eq('creator_id', creator.id).maybeSingle()
  if (!post) return null
  return {
    db,
    user,
    postId: post.id as string,
    creator: creator as { id: string; slug: string; is_official: boolean },
    post: post as { id: string; title: string; slug: string; published_at: string | null; article_format: string },
  }
}
