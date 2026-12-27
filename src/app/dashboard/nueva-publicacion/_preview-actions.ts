'use server'

// "Compartir vista previa": sirve para columnas y especiales en borrador.
import { requireOwnPost } from '@/lib/preview/owner'
import { PREVIEW_DAYS, decryptToken, encryptToken, hashToken, linkStatus, newToken, type LinkRow, type LinkStatus } from '@/lib/preview/token'

export type PreviewState = { error?: string; status: LinkStatus | 'sin-enlace'; url?: string; expiresAt?: string }

const link = (token: string) => `${(process.env.NEXT_PUBLIC_APP_URL ?? 'https://nebbuler.com').replace(/\/$/, '')}/preview#${token}`
const fail = (error: string): PreviewState => ({ status: 'sin-enlace', error })

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function latest(db: any, postId: string): Promise<PreviewState> {
  const { data, error } = await db.from('sala_preview_links')
    .select('id, post_id, token_cifrado, expires_at, revoked_at')
    .eq('post_id', postId).order('created_at', { ascending: false }).limit(1)
  if (error) return fail('No se pudo consultar el enlace. ¿Está aplicada la migración?')
  const row = data?.[0] as (LinkRow & { token_cifrado: string }) | undefined
  if (!row) return { status: 'sin-enlace' }
  const status = linkStatus(row)
  if (status !== 'activo') return { status, expiresAt: row.expires_at }
  try {
    return { status, expiresAt: row.expires_at, url: link(await decryptToken(row.token_cifrado)) }
  } catch {
    return { status, expiresAt: row.expires_at, error: 'No se puede volver a mostrar el enlace. Regenéralo.' }
  }
}

export async function getPreview(postId: string): Promise<PreviewState> {
  const own = await requireOwnPost(postId)
  return own ? latest(own.db, postId) : fail('No tienes permiso.')
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const revokeAll = (db: any, postId: string) =>
  db.from('sala_preview_links').update({ revoked_at: new Date().toISOString() }).eq('post_id', postId).is('revoked_at', null)

/** Genera un enlace nuevo. Si había uno, queda invalidado. */
export async function createPreview(postId: string): Promise<PreviewState> {
  const own = await requireOwnPost(postId)
  if (!own) return fail('No tienes permiso.')
  if (own.post.published_at) return fail('Ya está publicada: no necesita vista previa.')
  if (!own.post.title.trim()) return fail('Falta el título.')
  try {
    const token = newToken()
    const [token_hash, token_cifrado] = [await hashToken(token), await encryptToken(token)]
    const now = Date.now()
    await revokeAll(own.db, postId)
    const { error } = await own.db.from('sala_preview_links').insert({
      post_id: postId,
      token_hash,
      token_cifrado,
      created_by: own.user.id,
      created_at: new Date(now).toISOString(),
      expires_at: new Date(now + PREVIEW_DAYS * 86_400_000).toISOString(),
    })
    if (error) {
      console.error('[preview] insert', error.code)
      return fail('No se pudo generar el enlace.')
    }
  } catch (e) {
    console.error('[preview]', e instanceof Error ? e.message : 'error')
    return fail('No se pudo generar el enlace: revisa la clave PREVIEW_LINK_KEY.')
  }
  return latest(own.db, postId)
}

export async function revokePreview(postId: string): Promise<PreviewState> {
  const own = await requireOwnPost(postId)
  if (!own) return fail('No tienes permiso.')
  const { error } = await revokeAll(own.db, postId)
  return error ? fail('No se pudo revocar. Inténtalo de nuevo.') : latest(own.db, postId)
}
