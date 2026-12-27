import PostPreview, { PREVIEW_COLUMNS } from '@/components/preview/PostPreview'
import Unavailable from '@/components/preview/Unavailable'
import { linkFromCookie } from '@/lib/preview/access'
import { createServiceClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export default async function PrivatePreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const link = await linkFromCookie((await params).id)
  if (!link) return <Unavailable />
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: post } = await (createServiceClient() as any)
    .from('sala_posts').select(PREVIEW_COLUMNS).eq('id', link.post_id).maybeSingle()
  if (!post) return <Unavailable />
  return <PostPreview post={post} mode="private-preview" />
}
