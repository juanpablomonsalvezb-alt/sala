import { createServiceClient } from '@/lib/supabase/server'
import { getResend } from '@/lib/email'
import { getFounderColumns } from '@/lib/official-content'
import { stageLabel } from '@/lib/semillero-shared'
import {
  BASE_URL,
  MAX_BLURB,
  UNSUBSCRIBE_PLACEHOLDER,
  renderNewsletter,
  type NewsletterItem,
  type NewsletterSponsor,
} from '@/lib/newsletter-template'
import {
  hasUnsubscribeSecret,
  signUnsubscribeToken,
  unsubscribeApiUrl,
  unsubscribePageUrl,
  verifyUnsubscribeToken,
} from '@/lib/newsletter-token'

// Radar y Semillero no tienen mínimo: hay semanas sin novedades en ellos.
export const MIN_COLUMNS = 3

const FROM = process.env.NEWSLETTER_FROM ?? 'Nebbuler <boletin@nebbuler.com>'
const REPLY_TO = 'hello@nebbuler.com'
// Resend acepta hasta 100 correos por llamada a batch.send.
const BATCH_SIZE = 100
// Resend permite ~2 solicitudes por segundo: se espera entre lotes.
const BATCH_PAUSE_MS = 700

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = () => createServiceClient() as any
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// ─── Contenido nuevo ─────────────────────────────────────────────────────────

export type Candidate = { item: NewsletterItem; isNew: boolean; date: string }

export type DetectedContent = {
  since: string | null
  nextNumber: number
  candidates: Candidate[]
}

function clip(text: string | null | undefined, max = MAX_BLURB): string {
  const t = (text ?? '').replace(/\s+/g, ' ').trim()
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t
}

export async function getNextEditionNumber(): Promise<number> {
  const { data } = await db()
    .from('sala_newsletter_editions')
    .select('number')
    .order('number', { ascending: false })
    .limit(1)
    .maybeSingle()
  return ((data?.number as number | undefined) ?? 0) + 1
}

export async function getLastSentAt(): Promise<string | null> {
  const { data } = await db()
    .from('sala_newsletter_editions')
    .select('sent_at')
    .eq('status', 'sent')
    .order('sent_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  return (data?.sent_at as string | undefined) ?? null
}

// Todo lo publicado desde el último envío (isNew) más los 10 anteriores de
// cada tipo, para poder repetir algo si se quiere.
export async function detectContent(): Promise<DetectedContent> {
  const [since, nextNumber] = await Promise.all([getLastSentAt(), getNextEditionNumber()])
  const isNew = (d: string) => !since || new Date(d) > new Date(since)
  const candidates: Candidate[] = []

  const columns = await getFounderColumns(40)
  const cols = columns.filter((c) => isNew(c.publishedAt)).concat(columns.filter((c) => !isNew(c.publishedAt)).slice(0, 10))
  for (const c of cols) {
    candidates.push({
      isNew: isNew(c.publishedAt),
      date: c.publishedAt,
      item: {
        type: 'columna',
        id: c.id,
        title: c.title,
        blurb: clip(c.excerpt),
        url: `${BASE_URL}/${c.creatorSlug}/${c.slug}`,
        imageUrl: c.coverImageUrl,
      },
    })
  }

  const [{ data: deals }, { data: seeds }] = await Promise.all([
    db()
      .from('sala_radar_deals')
      .select('id, country_name, flag_emoji, amount_label, startup_name, stage, sector, description, logo_url, created_at')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(60),
    db()
      .from('sala_semillero')
      .select('id, name, tagline, country_name, flag_emoji, stage, sector, logo_url, created_at')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(60),
  ])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dealRows = (deals ?? []) as any[]
  const dealPick = dealRows.filter((d) => isNew(d.created_at)).concat(dealRows.filter((d) => !isNew(d.created_at)).slice(0, 10))
  for (const d of dealPick) {
    candidates.push({
      isNew: isNew(d.created_at),
      date: d.created_at,
      item: {
        type: 'radar',
        id: d.id,
        title: d.startup_name,
        blurb: clip(d.description),
        url: `${BASE_URL}/radar#deal-${d.id}`,
        imageUrl: d.logo_url ?? null,
        flag: d.flag_emoji ?? '',
        country: d.country_name,
        amount: d.amount_label,
        stage: d.stage,
        sector: d.sector ?? undefined,
      },
    })
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const seedRows = (seeds ?? []) as any[]
  const seedPick = seedRows.filter((s) => isNew(s.created_at)).concat(seedRows.filter((s) => !isNew(s.created_at)).slice(0, 10))
  for (const s of seedPick) {
    candidates.push({
      isNew: isNew(s.created_at),
      date: s.created_at,
      item: {
        type: 'semillero',
        id: s.id,
        title: s.name,
        blurb: clip(s.tagline),
        url: `${BASE_URL}/radar/semillero`,
        imageUrl: s.logo_url ?? null,
        flag: s.flag_emoji ?? '',
        country: s.country_name,
        stage: stageLabel(s.stage),
        sector: s.sector ?? undefined,
      },
    })
  }

  return { since, nextNumber, candidates }
}

// ─── Suscriptores ────────────────────────────────────────────────────────────

export async function countActiveSubscribers(): Promise<number> {
  const { count } = await db()
    .from('sala_newsletter_subscribers')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'active')
    .is('unsubscribed_at', null)
  return count ?? 0
}

// Baja por token firmado (HMAC). Devuelve true si el token era válido.
export async function unsubscribeSigned(token: string): Promise<boolean> {
  const id = verifyUnsubscribeToken(token)
  if (!id) return false
  const { error } = await db()
    .from('sala_newsletter_subscribers')
    .update({ status: 'unsubscribed', unsubscribed_at: new Date().toISOString() })
    .eq('id', id)
  return !error
}

// Baja por el token aleatorio antiguo (correos enviados antes del HMAC).
export async function unsubscribeLegacy(token: string): Promise<boolean> {
  if (!token || token.length < 20) return false
  const { data, error } = await db()
    .from('sala_newsletter_subscribers')
    .update({ status: 'unsubscribed', unsubscribed_at: new Date().toISOString() })
    .eq('unsubscribe_token', token)
    .is('unsubscribed_at', null)
    .select('id')
    .maybeSingle()
  return !error && !!data
}

// ─── Render de una edición ───────────────────────────────────────────────────

export type EditionInput = {
  number: number
  subject: string
  preheader: string
  intro: string
  items: NewsletterItem[]
  sponsor?: NewsletterSponsor | null
}

export function cleanItems(items: NewsletterItem[]): NewsletterItem[] {
  return items.slice(0, 40).map((i) => ({ ...i, blurb: clip(i.blurb) }))
}

export function renderEdition(input: EditionInput, unsubscribeUrl = UNSUBSCRIBE_PLACEHOLDER) {
  return renderNewsletter({ ...input, items: cleanItems(input.items), unsubscribeUrl })
}

// ─── Envíos ──────────────────────────────────────────────────────────────────

type SendResult = { ok: boolean; error?: string; recipients?: number }

export async function sendEditionTest(input: EditionInput, toEmail: string): Promise<SendResult> {
  try {
    const { html, text } = renderEdition(input, `${BASE_URL}/baja`)
    const { error } = await getResend().emails.send({
      from: FROM,
      replyTo: REPLY_TO,
      to: toEmail,
      subject: `[PRUEBA] ${input.subject}`,
      html,
      text,
    })
    return error ? { ok: false, error: error.message } : { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Error desconocido' }
  }
}

type BatchEmail = {
  from: string
  replyTo: string
  to: string
  subject: string
  html: string
  text: string
  headers: Record<string, string>
}

async function sendBatchWithRetry(emails: BatchEmail[], idempotencyKey: string): Promise<string | null> {
  const resend = getResend()
  let lastError = 'Error desconocido'
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const { error } = await resend.batch.send(emails, { idempotencyKey })
      if (!error) return null
      lastError = error.message
      const transient = error.statusCode === null || error.statusCode === 429 || error.statusCode >= 500
      if (!transient) return lastError
    } catch (err) {
      lastError = err instanceof Error ? err.message : lastError
    }
    await sleep(1500 * (attempt + 1))
  }
  return lastError
}

// Envío real. Idempotente: el número de edición es único, solo se envía desde
// "draft" y se marca "sending" de forma atómica antes de mandar nada.
export async function sendEdition(input: EditionInput): Promise<SendResult> {
  if (!hasUnsubscribeSecret()) {
    return { ok: false, error: 'Falta UNSUBSCRIBE_SECRET en las variables de entorno (mínimo 16 caracteres). Sin eso no se puede firmar el enlace de baja.' }
  }
  if (!input.subject.trim()) return { ok: false, error: 'Escribe el asunto.' }
  if (input.items.length === 0) return { ok: false, error: 'Selecciona al menos un ítem.' }
  if (input.items.filter((i) => i.type === 'columna').length < MIN_COLUMNS) {
    return { ok: false, error: `Una edición necesita al menos ${MIN_COLUMNS} columnas.` }
  }

  const client = db()
  const { data: subs, error: subsError } = await client
    .from('sala_newsletter_subscribers')
    .select('id, email')
    .eq('status', 'active')
    .is('unsubscribed_at', null)
    .order('subscribed_at', { ascending: true })
  if (subsError) return { ok: false, error: subsError.message }
  const subscribers = (subs ?? []) as { id: string; email: string }[]
  if (subscribers.length === 0) return { ok: false, error: 'No hay suscriptores activos.' }

  const archived = renderEdition(input, `${BASE_URL}/baja`)
  const row = {
    number: input.number,
    subject: input.subject.trim(),
    preheader: input.preheader.trim(),
    intro: input.intro.trim(),
    html: archived.html,
    text: archived.text,
    items: cleanItems(input.items),
  }

  // Reclama la edición. 23505 = el número ya existe.
  const inserted = await client.from('sala_newsletter_editions').insert({ ...row, status: 'sending' }).select('id').maybeSingle()
  let editionId: string | undefined = inserted.data?.id
  if (inserted.error) {
    if (inserted.error.code !== '23505') return { ok: false, error: inserted.error.message }
    const claimed = await client
      .from('sala_newsletter_editions')
      .update({ ...row, status: 'sending' })
      .eq('number', input.number)
      .eq('status', 'draft')
      .select('id')
      .maybeSingle()
    editionId = claimed.data?.id
    if (!editionId) return { ok: false, error: `La edición ${input.number} ya fue enviada o se está enviando.` }
  }

  let sent = 0
  for (let i = 0; i < subscribers.length; i += BATCH_SIZE) {
    const chunk = subscribers.slice(i, i + BATCH_SIZE)
    const emails: BatchEmail[] = chunk.map((s) => {
      const token = signUnsubscribeToken(s.id)
      const rendered = renderEdition(input, unsubscribePageUrl(token))
      return {
        from: FROM,
        replyTo: REPLY_TO,
        to: s.email,
        subject: row.subject,
        html: rendered.html,
        text: rendered.text,
        headers: {
          'List-Unsubscribe': `<${unsubscribeApiUrl(token)}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      }
    })
    const failure = await sendBatchWithRetry(emails, `edition-${input.number}-batch-${i / BATCH_SIZE}`)
    if (failure) {
      await client.from('sala_newsletter_editions').update({ recipients_count: sent }).eq('id', editionId)
      return {
        ok: false,
        recipients: sent,
        error: `Se enviaron ${sent} de ${subscribers.length} y falló el siguiente lote: ${failure}. La edición queda en "enviando" para que no se duplique; revísala antes de reenviar.`,
      }
    }
    sent += chunk.length
    if (i + BATCH_SIZE < subscribers.length) await sleep(BATCH_PAUSE_MS)
  }

  await client
    .from('sala_newsletter_editions')
    .update({ status: 'sent', sent_at: new Date().toISOString(), recipients_count: sent })
    .eq('id', editionId)
  return { ok: true, recipients: sent }
}

// ─── Bienvenida ──────────────────────────────────────────────────────────────

export async function sendWelcomeEmail(email: string, subscriberId: string): Promise<void> {
  if (!process.env.RESEND_API_KEY || !hasUnsubscribeSecret()) return
  try {
    const columns = await getFounderColumns(3)
    const items: NewsletterItem[] = columns.map((c) => ({
      type: 'columna',
      id: c.id,
      title: c.title,
      blurb: clip(c.excerpt),
      url: `${BASE_URL}/${c.creatorSlug}/${c.slug}`,
      imageUrl: c.coverImageUrl,
    }))
    const token = signUnsubscribeToken(subscriberId)
    const { html, text } = renderNewsletter({
      number: 0,
      subject: 'Bienvenido a Nebbuler',
      preheader: 'Estas son las últimas columnas para que empieces por algo bueno.',
      intro:
        'Gracias por suscribirte. Nebbuler cuenta las historias de las startups, la tecnología y los negocios de Latinoamérica.\n\nPara empezar, estas son nuestras tres columnas más recientes.',
      items,
      unsubscribeUrl: unsubscribePageUrl(token),
      variant: 'welcome',
    })
    await getResend().emails.send({
      from: FROM,
      replyTo: REPLY_TO,
      to: email,
      subject: 'Bienvenido a Nebbuler',
      html,
      text,
      headers: {
        'List-Unsubscribe': `<${unsubscribeApiUrl(token)}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    })
  } catch (err) {
    console.error('[newsletter] welcome email failed:', err)
  }
}
