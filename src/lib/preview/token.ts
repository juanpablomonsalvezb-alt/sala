// Tokens de vista previa: 32 bytes aleatorios. En la base quedan su hash (para validar)
// y una copia cifrada con AES-GCM (para volver a copiar el enlace).

export const PREVIEW_DAYS = 7
const enc = new TextEncoder()

const b64url = (b: Uint8Array) => Buffer.from(b).toString('base64url')

export const newToken = () => b64url(crypto.getRandomValues(new Uint8Array(32)))

export const isToken = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9_-]{43}$/.test(v)

export async function hashToken(token: string): Promise<string> {
  return Buffer.from(await crypto.subtle.digest('SHA-256', enc.encode(token))).toString('hex')
}

async function key(secret = process.env.PREVIEW_LINK_KEY ?? '') {
  const raw = Buffer.from(secret, 'base64')
  if (raw.length !== 32) throw new Error('Falta PREVIEW_LINK_KEY (32 bytes en base64).')
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])
}

export async function encryptToken(token: string, secret?: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(secret), enc.encode(token)))
  return `${b64url(iv)}.${b64url(data)}`
}

export async function decryptToken(stored: string, secret?: string): Promise<string> {
  const [iv, data] = stored.split('.').map((p) => new Uint8Array(Buffer.from(p, 'base64url')))
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await key(secret), data))
}

export type LinkRow = { id: string; post_id: string; expires_at: string; revoked_at: string | null }
export type LinkStatus = 'activo' | 'vencido' | 'revocado'

export function linkStatus(link: LinkRow, now = Date.now()): LinkStatus {
  if (link.revoked_at) return 'revocado'
  return new Date(link.expires_at).getTime() > now ? 'activo' : 'vencido'
}
