import { createClient } from '@/lib/supabase/server'
import NuevaPublicacionClient from './_components/NuevaPublicacionClient'
import { COMPANY_COLUMNS, toMentionCompany, type MentionCompany } from '@/lib/mentions'
import { clampFocus } from '@/lib/cover-focus'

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
    }

    if (edit && creator) {
      const BASE_EDIT_COLUMNS =
        'id, title, content, is_free, published_at, post_type, column_kind, cover_image_url, cover_focus_x, cover_focus_y, revista_pdf_path, revista_pdf_name, revista_pdf_size'
      let { data: post, error: postError } = await db
        .from('sala_posts')
        .select(`${BASE_EDIT_COLUMNS}, category, sector, tags, meta_description`)
        .eq('id', edit)
        .eq('creator_id', creator.id)
        .maybeSingle()

      // Si la migración de category/sector/tags/meta_description todavía no
      // se aplicó (42703 = columna inexistente), reintenta sin ellas.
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
        }
      }
    }
  }

  return <NuevaPublicacionClient initial={initial} isOfficial={isOfficial} companies={companies} />
}
