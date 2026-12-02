import { createServiceClient } from '@/lib/supabase/server'
import { getResend } from '@/lib/email'
import { getFounderColumns } from '@/lib/official-content'
import { getRadarDeals } from '@/lib/radar'
import { FOUNDER, FOUNDER_URL } from '@/lib/founder'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://nebbuler.com'
const FROM = 'Nebbuler <boletin@nebbuler.com>'

// Resend acepta hasta 100 emails por llamada a batch.send — ver
// node_modules/resend/dist/index.d.mts (CreateBatchOptions).
const BATCH_SIZE = 100

type DigestPost = { title: string; excerpt: string | null; url: string; coverImageUrl: string | null }
type DigestDeal = { startupName: string; countryName: string; flagEmoji: string; amountLabel: string; stage: string; url: string }

async function buildDigestContent(): Promise<{ posts: DigestPost[]; deals: DigestDeal[] }> {
  const [columns, deals] = await Promise.all([
    getFounderColumns(5),
    getRadarDeals(5),
  ])

  return {
    posts: columns.map((c) => ({
      title: c.title,
      excerpt: c.excerpt,
      url: `${BASE_URL}/${c.creatorSlug}/${c.slug}`,
      coverImageUrl: c.coverImageUrl,
    })),
    deals: deals.map((d) => ({
      startupName: d.startupName,
      countryName: d.countryName,
      flagEmoji: d.flagEmoji,
      amountLabel: d.amountLabel,
      stage: d.stage,
      url: `${BASE_URL}/radar#deal-${d.id}`,
    })),
  }
}

// Mismo estilo editorial que el resto de los emails transaccionales
// (src/lib/email.ts: barra naranja, Georgia, tarjeta blanca sobre gris) —
// no se inventa un sistema visual nuevo para este correo.
function buildDigestHtml(params: {
  posts: DigestPost[]
  deals: DigestDeal[]
  unsubscribeUrl: string | null
  /** Carta del editor (texto plano; párrafos separados por línea en blanco). Opcional. */
  editorNote?: string | null
}): string {
  const note = params.editorNote?.trim()
  const editorNoteHtml = note
    ? `<tr><td style="padding:20px 32px 8px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#F6F4F1;"><tr><td style="padding:24px;">
            <p style="margin:0 0 12px;font-family:Arial,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;color:#D43D00;text-transform:uppercase;">Carta del editor</p>
            ${note
              .split(/\n\s*\n/)
              .map((para) => `<p style="margin:0 0 14px;font-family:Georgia,serif;font-size:16px;line-height:1.7;color:#121212;">${escapeHtml(para.trim()).replace(/\n/g, '<br>')}</p>`)
              .join('')}
            <p style="margin:6px 0 0;font-family:Georgia,serif;font-style:italic;font-size:17px;color:#121212;">${escapeHtml(FOUNDER.name)}</p>
            <p style="margin:2px 0 0;font-family:Arial,sans-serif;font-size:12px;color:#666666;">Fundador y editor de Nebbuler</p>
          </td></tr></table>
        </td></tr>`
    : ''

  const postsHtml = params.posts.length
    ? params.posts.map((p) => `
      <tr><td style="padding:16px 0;border-bottom:1px solid #EFEFEF;">
        <table width="100%" cellpadding="0" cellspacing="0"><tr>
          ${p.coverImageUrl ? `
          <td width="72" valign="top" style="padding-right:14px;">
            <a href="${p.url}"><img src="${p.coverImageUrl}" alt="" width="72" height="72" style="display:block;width:72px;height:72px;object-fit:cover;object-position:top;border:1px solid #EFEFEF;" /></a>
          </td>` : ''}
          <td valign="top">
            <a href="${p.url}" style="font-family:Georgia,serif;font-size:17px;font-weight:bold;color:#121212;text-decoration:none;line-height:1.3;">${escapeHtml(p.title)}</a>
            ${p.excerpt ? `<p style="margin:6px 0 0;font-family:Arial,sans-serif;font-size:13px;color:#666666;line-height:1.5;">${escapeHtml(p.excerpt.slice(0, 140))}${p.excerpt.length > 140 ? '…' : ''}</p>` : ''}
          </td>
        </tr></table>
      </td></tr>`).join('')
    : `<tr><td style="padding:16px 0;font-family:Arial,sans-serif;font-size:13px;color:#999999;">Sin columnas nuevas esta semana.</td></tr>`

  const dealsHtml = params.deals.length
    ? params.deals.map((d) => `
      <tr><td style="padding:12px 0;border-bottom:1px solid #EFEFEF;">
        <a href="${d.url}" style="font-family:Arial,sans-serif;font-size:14px;font-weight:bold;color:#121212;text-decoration:none;">${d.flagEmoji} ${escapeHtml(d.startupName)}</a>
        <span style="font-family:Arial,sans-serif;font-size:12px;color:#767676;"> — ${escapeHtml(d.countryName)} · ${escapeHtml(d.stage)} · <strong style="color:#FF4F00;">${escapeHtml(d.amountLabel)}</strong></span>
      </td></tr>`).join('')
    : `<tr><td style="padding:12px 0;font-family:Arial,sans-serif;font-size:13px;color:#999999;">Sin rondas nuevas en el Radar esta semana.</td></tr>`

  const unsubscribeHtml = params.unsubscribeUrl
    ? `<p style="margin:24px 0 0;font-family:Arial,sans-serif;font-size:11px;color:#999999;text-align:center;">
         <a href="${params.unsubscribeUrl}" style="color:#999999;">Cancelar suscripción</a>
       </p>`
    : ''

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Nebbuler — Lo último</title>
</head>
<body style="margin:0;padding:0;background:#F7F7F7;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F7F7;padding:40px 20px;">
    <tr><td>
      <table width="600" cellpadding="0" cellspacing="0" align="center" style="background:#FFFFFF;max-width:600px;width:100%;border:1px solid #E8E8E8;">
        <tr><td style="background:#FF4F00;height:4px;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td style="padding:32px 32px 8px;">
          <p style="margin:0 0 4px;font-family:Arial,sans-serif;font-size:10px;font-weight:bold;letter-spacing:3px;color:#999999;text-transform:uppercase;">NEBBULER</p>
          <h1 style="margin:0;font-family:Georgia,serif;font-size:22px;font-weight:bold;color:#121212;">Lo último en startups, tecnología y negocios de LATAM</h1>
        </td></tr>
        ${editorNoteHtml}
        <tr><td style="padding:16px 32px 0;">
          <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;color:#FF4F00;text-transform:uppercase;">Columnas</p>
          <table width="100%" cellpadding="0" cellspacing="0">${postsHtml}</table>
        </td></tr>
        <tr><td style="padding:24px 32px 32px;">
          <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;color:#FF4F00;text-transform:uppercase;">Últimas rondas en el Radar</p>
          <table width="100%" cellpadding="0" cellspacing="0">${dealsHtml}</table>
          <a href="${BASE_URL}/radar" style="display:inline-block;margin-top:16px;font-family:Arial,sans-serif;font-size:11px;font-weight:bold;letter-spacing:1px;color:#FF4F00;text-decoration:none;">VER TODO EL RADAR &rarr;</a>
        </td></tr>
        <tr><td style="padding:0 32px 28px;">
          <p style="margin:0;padding-top:16px;border-top:1px solid #EFEFEF;font-family:Arial,sans-serif;font-size:12px;line-height:1.6;color:#666666;">Editado por <a href="${FOUNDER_URL}" style="color:#121212;font-weight:bold;">${escapeHtml(FOUNDER.name)}</a>.${FOUNDER.email ? ' ¿Comentarios o una startup que debería conocer? Responde este correo.' : ''}</p>
        </td></tr>
      </table>
      ${unsubscribeHtml}
    </td></tr>
  </table>
</body>
</html>`
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

// Envío de prueba: a una sola dirección, sin tocar la lista de suscriptores
// ni el log. Para probar el render real por Resend antes de mandarlo en serio.
export async function sendNewsletterTest(toEmail: string, editorNote?: string | null): Promise<{ ok: boolean; error?: string }> {
  const { posts, deals } = await buildDigestContent()
  const html = buildDigestHtml({ posts, deals, unsubscribeUrl: null, editorNote })
  try {
    await getResend().emails.send({
      from: FROM,
      ...(FOUNDER.email ? { replyTo: FOUNDER.email } : {}),
      to: toEmail,
      subject: '[PRUEBA] Nebbuler — Lo último en startups, tecnología y negocios',
      html,
    })
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Error desconocido' }
  }
}

// Envío real: a todos los suscriptores activos de sala_newsletter_subscribers,
// cada uno con su propio link de baja. Registra el envío en el log.
export async function sendNewsletterDigest(editorNote?: string | null): Promise<{ ok: boolean; recipients: number; error?: string }> {
  const supabase = createServiceClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any

  const { data: subscribers, error: subsError } = await db
    .from('sala_newsletter_subscribers')
    .select('email, unsubscribe_token')
    .is('unsubscribed_at', null)

  if (subsError) {
    return { ok: false, recipients: 0, error: subsError.message }
  }
  if (!subscribers || subscribers.length === 0) {
    return { ok: true, recipients: 0 }
  }

  const { posts, deals } = await buildDigestContent()
  const subject = 'Nebbuler — Lo último en startups, tecnología y negocios'

  const resend = getResend()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type Subscriber = { email: string; unsubscribe_token: string }
  const typed = subscribers as Subscriber[]

  for (let i = 0; i < typed.length; i += BATCH_SIZE) {
    const chunk = typed.slice(i, i + BATCH_SIZE)
    await resend.batch.send(
      chunk.map((s) => ({
        from: FROM,
        ...(FOUNDER.email ? { replyTo: FOUNDER.email } : {}),
        to: s.email,
        subject,
        html: buildDigestHtml({
          posts,
          deals,
          unsubscribeUrl: `${BASE_URL}/api/newsletter/unsubscribe?token=${s.unsubscribe_token}`,
          editorNote,
        }),
        headers: {
          'List-Unsubscribe': `<${BASE_URL}/api/newsletter/unsubscribe?token=${s.unsubscribe_token}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      }))
    )
  }

  await db.from('sala_newsletter_digest_log').insert({
    recipients_count: typed.length,
    posts_included: posts.length,
    deals_included: deals.length,
  })

  return { ok: true, recipients: typed.length }
}
