import { NextRequest, NextResponse } from 'next/server'
import { suppressEmail } from '@/lib/email-suppression'
import { getResend } from '@/lib/email'
import { createServiceClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

/**
 * Webhook de Resend — recibe eventos de bounce / complaint / delivered.
 * Auto-suprime emails problemáticos para que no se vuelvan a intentar.
 *
 * Configurar en Resend Dashboard → Webhooks:
 *   URL: https://nebbuler.com/api/webhooks/resend
 *   Events: email.bounced, email.complained, email.delivered_delayed
 *   Signing secret → set en RESEND_WEBHOOK_SECRET
 */

// Resend firma con Svix: `v1,<base64>` sobre `id.timestamp.body`. La
// verificación la hace el SDK (la comparación HMAC simple anterior rechazaba
// todos los eventos válidos en cuanto había un secreto configurado).
function verifySignature(body: string, request: NextRequest, secret: string): boolean {
  try {
    getResend().webhooks.verify({
      payload: body,
      headers: {
        id: request.headers.get('svix-id') ?? '',
        timestamp: request.headers.get('svix-timestamp') ?? '',
        signature: request.headers.get('svix-signature') ?? '',
      },
      webhookSecret: secret,
    })
    return true
  } catch {
    return false
  }
}

// Además de la lista de supresión general, el boletín deja de enviar a quien
// rebotó o se quejó (sala_newsletter_subscribers.status).
async function markSubscribers(emails: string[], status: 'bounced' | 'unsubscribed') {
  if (emails.length === 0) return
  const patch = status === 'bounced' ? { status } : { status, unsubscribed_at: new Date().toISOString() }
  const { error } = await createServiceClient()
    .from('sala_newsletter_subscribers')
    .update(patch)
    .in('email', emails.map((e) => e.toLowerCase()))
  if (error) console.error('[resend webhook] no se pudo actualizar suscriptores:', error)
}

export async function POST(request: NextRequest) {
  const body = await request.text()
  const secret = process.env.RESEND_WEBHOOK_SECRET ?? ''

  // En desarrollo / si no hay secret configurado, aceptamos sin firma pero logeamos
  if (secret) {
    if (!verifySignature(body, request, secret)) {
      console.warn('[resend webhook] firma inválida')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }
  }

  let event: { type: string; data: { email_id: string; to: string[]; bounce?: { type: string; subType: string }; complaint?: unknown } }
  try {
    event = JSON.parse(body)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const recipients = event.data?.to ?? []

  // Suprimir según tipo de evento
  if (event.type === 'email.bounced') {
    const bounceType = event.data?.bounce?.type ?? 'unknown'
    for (const email of recipients) {
      // Solo suprimir hard bounces (permanente). Soft bounces son temporales.
      if (bounceType === 'hard' || bounceType === 'permanent' || bounceType === 'undetermined') {
        await suppressEmail(email, 'bounce', `${bounceType}/${event.data?.bounce?.subType ?? ''}`)
        console.log(`[resend webhook] suprimido por bounce: ${email}`)
        await markSubscribers([email], 'bounced')
      }
    }
  } else if (event.type === 'email.complained') {
    for (const email of recipients) {
      await suppressEmail(email, 'spam_complaint', 'user marked as spam')
      console.log(`[resend webhook] suprimido por spam complaint: ${email}`)
      await markSubscribers([email], 'unsubscribed')
    }
  }

  return NextResponse.json({ received: true })
}
