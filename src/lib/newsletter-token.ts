import { createHmac, timingSafeEqual } from 'crypto'
import { BASE_URL } from '@/lib/newsletter-template'

// Token de baja firmado por suscriptor: `<id>.<firma HMAC-SHA256>`.
// Requiere UNSUBSCRIBE_SECRET; sin él no se puede enviar (ver newsletter.ts).
function secret(): string | null {
  const s = process.env.UNSUBSCRIBE_SECRET
  return s && s.length >= 16 ? s : null
}

export function hasUnsubscribeSecret(): boolean {
  return secret() !== null
}

function sign(id: string, key: string): string {
  return createHmac('sha256', key).update(id).digest('base64url')
}

export function signUnsubscribeToken(id: string): string {
  const key = secret()
  if (!key) throw new Error('UNSUBSCRIBE_SECRET falta o es demasiado corto (mínimo 16 caracteres).')
  return `${id}.${sign(id, key)}`
}

// Devuelve el id del suscriptor si la firma es válida; null si no.
export function verifyUnsubscribeToken(token: string): string | null {
  const key = secret()
  if (!key || typeof token !== 'string') return null
  const dot = token.lastIndexOf('.')
  if (dot < 1) return null
  const id = token.slice(0, dot)
  const given = Buffer.from(token.slice(dot + 1))
  const expected = Buffer.from(sign(id, key))
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null
  return /^[0-9a-f-]{36}$/i.test(id) ? id : null
}

export function unsubscribePageUrl(token: string): string {
  return `${BASE_URL}/baja?t=${encodeURIComponent(token)}`
}

// Endpoint que reciben Gmail/Outlook para la baja de un clic (List-Unsubscribe-Post).
export function unsubscribeApiUrl(token: string): string {
  return `${BASE_URL}/api/newsletter/unsubscribe?t=${encodeURIComponent(token)}`
}
