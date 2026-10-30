import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import KitSocialClient from './_client'

export default async function KitSocialPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/entrar')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const { data: creator } = await db
    .from('sala_creators')
    .select('id, is_official')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!creator?.is_official) redirect('/dashboard')

  const { data: posts } = await db
    .from('sala_posts')
    .select('id, title, cover_image_url')
    .eq('creator_id', creator.id)
    .not('published_at', 'is', null)
    .order('published_at', { ascending: false })
    .limit(30)

  return <KitSocialClient posts={posts ?? []} />
}
