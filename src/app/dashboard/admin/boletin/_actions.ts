'use server'

import { revalidatePath } from 'next/cache'
import { requireOfficial } from '@/lib/fundadores/server'
import { countActiveSubscribers, renderEdition, sendEdition, sendEditionTest, cleanItems, type EditionInput } from '@/lib/newsletter'
import { hasUnsubscribeSecret } from '@/lib/newsletter-token'

type Result = { ok?: boolean; error?: string; html?: string; recipients?: number }

function isHttp(u: unknown): u is string {
  return typeof u === 'string' && /^https?:\/\//i.test(u)
}

// Nunca se confía en lo que manda el cliente: se normaliza todo en el servidor.
function sanitize(raw: EditionInput): EditionInput {
  const items = cleanItems(
    (Array.isArray(raw.items) ? raw.items : [])
      .filter((i) => i && ['columna', 'radar', 'semillero'].includes(i.type) && isHttp(i.url))
      .map((i) => ({ ...i, imageUrl: isHttp(i.imageUrl) ? i.imageUrl : null }))
  )
  const sponsor = raw.sponsor?.name?.trim()
    ? {
        name: raw.sponsor.name.trim().slice(0, 80),
        url: isHttp(raw.sponsor.url) ? raw.sponsor.url : '',
        text: String(raw.sponsor.text ?? '').trim().slice(0, 200),
      }
    : null
  return {
    number: Math.max(1, Math.floor(Number(raw.number) || 1)),
    subject: String(raw.subject ?? '').trim().slice(0, 200),
    preheader: String(raw.preheader ?? '').trim().slice(0, 200),
    intro: String(raw.intro ?? '').trim().slice(0, 1200),
    items,
    sponsor,
  }
}

export async function previewEdition(raw: EditionInput): Promise<Result> {
  await requireOfficial()
  return { ok: true, html: renderEdition(sanitize(raw)).html }
}

export async function countRecipients(): Promise<Result> {
  await requireOfficial()
  return { ok: true, recipients: await countActiveSubscribers() }
}

export async function sendTest(raw: EditionInput): Promise<Result> {
  const { user } = await requireOfficial()
  if (!user.email) return { error: 'Tu cuenta no tiene un correo asociado.' }
  const input = sanitize(raw)
  if (!input.subject) return { error: 'Escribe el asunto.' }
  const r = await sendEditionTest(input, user.email)
  return r.ok ? { ok: true } : { error: r.error ?? 'No se pudo enviar la prueba.' }
}

export async function sendReal(raw: EditionInput, confirmedRecipients: number): Promise<Result> {
  await requireOfficial()
  if (!hasUnsubscribeSecret()) {
    return { error: 'Falta UNSUBSCRIBE_SECRET en Vercel (mínimo 16 caracteres). Agrégalo y vuelve a desplegar.' }
  }
  const input = sanitize(raw)
  // Si la cantidad cambió desde que se mostró el diálogo, se pide confirmar de nuevo.
  const current = await countActiveSubscribers()
  if (current !== confirmedRecipients) {
    return { error: `La cantidad de suscriptores cambió (${confirmedRecipients} → ${current}). Vuelve a confirmar.` }
  }
  const r = await sendEdition(input)
  revalidatePath('/dashboard/admin/boletin')
  revalidatePath('/boletin')
  return r.ok ? { ok: true, recipients: r.recipients } : { error: r.error ?? 'No se pudo enviar.', recipients: r.recipients }
}
