// Validación del enlace privado. Se ejecuta en el servidor en cada solicitud.
import { cookies } from 'next/headers'
import { createServiceClient } from '@/lib/supabase/server'
import { hashToken, isToken, linkStatus, type LinkRow } from './token'

export const cookieName = (linkId: string) => `nbp_${linkId}`

const COLUMNS = 'id, post_id, expires_at, revoked_at'
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = () => createServiceClient() as any

/** Devuelve el enlace solo si el token es válido, está vigente y la columna sigue en borrador. */
export async function activeLink(token: unknown): Promise<LinkRow | null> {
  if (!isToken(token)) return null
  const client = db()
  const { data: link } = await client.from('sala_preview_links').select(COLUMNS).eq('token_hash', await hashToken(token)).maybeSingle()
  if (!link || linkStatus(link) !== 'activo') return null
  const { data: post } = await client.from('sala_posts').select('published_at').eq('id', link.post_id).maybeSingle()
  return post && !post.published_at ? (link as LinkRow) : null
}

/** El enlace `linkId` tal como lo presenta la cookie de este navegador. */
export async function linkFromCookie(linkId: string): Promise<LinkRow | null> {
  if (!/^[0-9a-f-]{36}$/.test(linkId)) return null
  const link = await activeLink((await cookies()).get(cookieName(linkId))?.value)
  return link?.id === linkId ? link : null
}

/** ¿Alguna cookie de vista previa da acceso a esta columna? (para sus imágenes) */
export async function cookieAllowsPost(postId: string): Promise<boolean> {
  const all = (await cookies()).getAll().filter((c) => c.name.startsWith('nbp_')).slice(0, 10)
  for (const c of all) if ((await activeLink(c.value))?.post_id === postId) return true
  return false
}
