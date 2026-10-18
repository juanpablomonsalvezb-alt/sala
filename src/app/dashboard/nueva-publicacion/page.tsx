import { createClient } from '@/lib/supabase/server'
import NuevaPublicacionClient from './_components/NuevaPublicacionClient'

type PostInitial = {
  id: string
  title: string
  content: string
  isFree: boolean
  isPublished: boolean
  postType: 'post' | 'revista'
  coverImageUrl: string | null
  revistaPdfPath: string | null
  revistaPdfName: string | null
  revistaPdfSize: number | null
}

export default async function NuevaPublicacionPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>
}) {
  const { edit } = await searchParams

  let initial: PostInitial | null = null
  let isOfficial = false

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

    if (edit && creator) {
      const { data: post } = await db
        .from('sala_posts')
        .select('id, title, content, is_free, published_at, post_type, cover_image_url, revista_pdf_path, revista_pdf_name, revista_pdf_size')
        .eq('id', edit)
        .eq('creator_id', creator.id)
        .maybeSingle()

      if (post) {
        initial = {
          id: post.id,
          title: post.title ?? '',
          content: post.content ?? '',
          isFree: !!post.is_free,
          isPublished: !!post.published_at,
          postType: post.post_type === 'revista' ? 'revista' : 'post',
          coverImageUrl: post.cover_image_url ?? null,
          revistaPdfPath: post.revista_pdf_path ?? null,
          revistaPdfName: post.revista_pdf_name ?? null,
          revistaPdfSize: post.revista_pdf_size ?? null,
        }
      }
    }
  }

  return <NuevaPublicacionClient initial={initial} isOfficial={isOfficial} />
}
