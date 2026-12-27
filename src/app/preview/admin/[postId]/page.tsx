// Vista previa interna: exige la sesión de quien escribió la columna.
import { notFound } from 'next/navigation'
import PostPreview, { PREVIEW_COLUMNS } from '@/components/preview/PostPreview'
import { requireOwnPost } from '@/lib/preview/owner'

export const dynamic = 'force-dynamic'

export default async function AdminPreviewPage({ params }: { params: Promise<{ postId: string }> }) {
  const own = await requireOwnPost((await params).postId)
  if (!own) notFound()
  const { data: post } = await own.db.from('sala_posts').select(PREVIEW_COLUMNS).eq('id', own.postId).maybeSingle()
  if (!post) notFound()
  return <PostPreview post={post} mode="admin-preview" />
}
