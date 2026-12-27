'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { Creator } from '@/types/database'

export async function deletePost(formData: FormData) {
  const postId = formData.get('postId') as string
  if (!postId) return

  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const { data: creatorRaw } = await db
    .from('sala_creators')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  const creator = creatorRaw as Pick<Creator, 'id'> | null
  if (!creator) return

  await db
    .from('sala_posts')
    .delete()
    .eq('id', postId)
    .eq('creator_id', creator.id)

  // La portada y el artículo dejan de mostrar lo que ya no está publicado.
  revalidatePath('/')
  revalidatePath('/[creator]/[post]', 'page')
  revalidatePath('/dashboard/publicaciones')
  revalidatePath('/dashboard')
}

export async function unpublishPost(formData: FormData) {
  const postId = formData.get('postId') as string
  if (!postId) return

  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const { data: creatorRaw } = await db
    .from('sala_creators')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  const creator = creatorRaw as Pick<Creator, 'id'> | null
  if (!creator) return

  await db
    .from('sala_posts')
    .update({ published_at: null })
    .eq('id', postId)
    .eq('creator_id', creator.id)

  // La portada y el artículo dejan de mostrar lo que ya no está publicado.
  revalidatePath('/')
  revalidatePath('/[creator]/[post]', 'page')
  revalidatePath('/dashboard/publicaciones')
  revalidatePath('/dashboard')
}
