import { NextRequest, NextResponse, after } from 'next/server'
import { sendWelcomeEmail } from '@/lib/newsletter'
import { rateLimit, getClientIp } from '@/lib/rateLimit'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  // Rate limit: 10 suscripciones / hora por IP
  const ip = getClientIp(req.headers)
  const rl = rateLimit(`newsletter:${ip}`, 10, 60 * 60 * 1000)
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Demasiadas solicitudes' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter) } }
    )
  }

  const body = await req.json().catch(() => ({}))
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : ''
  // eslint-disable-next-line no-control-regex
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /[\r\n\x00]/.test(email)) {
    return NextResponse.json({ ok: false, error: 'Email inválido' }, { status: 400 })
  }

  // upsert por email: quien se había dado de baja y vuelve a suscribirse reactiva su cuenta.
  const supabase = createServiceClient()
  const { data: previous } = await supabase
    .from('sala_newsletter_subscribers')
    .select('status, unsubscribed_at')
    .eq('email', email)
    .maybeSingle()
  const { data: row, error } = await supabase
    .from('sala_newsletter_subscribers')
    .upsert(
      { email, name: name || null, unsubscribed_at: null, status: 'active' },
      { onConflict: 'email' }
    )
    .select('id')
    .maybeSingle()
  if (error) {
    console.error('[newsletter] upsert failed:', error)
    return NextResponse.json({ ok: false, error: 'No pudimos suscribirte. Intenta de nuevo.' }, { status: 500 })
  }
  // Bienvenida solo si es nueva o vuelve tras darse de baja (no en re-envíos del formulario).
  const isNewOrReturning = !previous || previous.status !== 'active' || previous.unsubscribed_at
  if (row?.id && isNewOrReturning) {
    after(() => sendWelcomeEmail(email, row.id))
  }
  return NextResponse.json({ ok: true })
}
