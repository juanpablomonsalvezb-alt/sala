'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { rateLimit } from '@/lib/rate-limit'

interface CommentResult {
  error?: string
  ok?: boolean
}

export async function addComment(
  postId: string,
  path: string,
  _prev: CommentResult,
  formData: FormData
): Promise<CommentResult> {
  if (!/^[0-9a-f-]{36}$/i.test(postId)) return { error: 'Publicación inválida.' }
  const body = String(formData.get('body') ?? '').trim()
  if (body.length < 2) return { error: 'Escribe tu comentario.' }
  if (body.length > 1500) return { error: 'Máximo 1.500 caracteres.' }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Inicia sesión para comentar.' }

  const rl = await rateLimit({ bucket: 'comment', key: user.id, limit: 5, windowSec: 60 * 10 })
  if (!rl.ok) return { error: 'Estás comentando muy rápido. Espera unos minutos.' }

  const name =
    (user.user_metadata?.full_name as string | undefined)?.trim() ||
    user.email?.split('@')[0] ||
    'Lector'

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('sala_comments')
    .insert({ post_id: postId, user_id: user.id, author_name: name.slice(0, 120), body })
  if (error) {
    console.error('[comments] insert failed:', error)
    return { error: 'No pudimos publicar tu comentario. Inténtalo de nuevo.' }
  }
  revalidatePath(path)
  return { ok: true }
}

export async function deleteComment(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '')
  const path = String(formData.get('path') ?? '/')
  if (!/^[0-9a-f-]{36}$/i.test(id)) return
  const supabase = await createClient()
  // RLS: solo borra los suyos.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from('sala_comments').delete().eq('id', id)
  revalidatePath(path)
}

export async function reportComment(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(id)) return
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).rpc('sala_report_comment', { p_comment_id: id })
}

// Solo Nebbuler Oficial (RLS también lo exige).
export async function hideComment(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '')
  const path = String(formData.get('path') ?? '/')
  if (!/^[0-9a-f-]{36}$/i.test(id)) return
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from('sala_comments').update({ is_hidden: true }).eq('id', id)
  revalidatePath(path)
}
