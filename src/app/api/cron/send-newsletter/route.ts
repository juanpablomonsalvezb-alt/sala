import { NextResponse } from 'next/server'
import { isAuthorizedCron } from '@/lib/cron-auth'
import { sendNewsletterDigest } from '@/lib/newsletter'
import { captureError, setTag } from '@/lib/observability'

export const runtime = 'nodejs'
export const maxDuration = 60

// Boletín de divulgación: últimas columnas + últimas rondas del Radar, a
// sala_newsletter_subscribers (la gente que se anotó desde /registro, el
// formulario de /equipo o el SubscribeWidget — antes nadie les mandaba nada).
// Distinto del boletín semanal viejo (send-boletin, otra tabla, tendencias
// SEO en vez de noticias/rondas) — ese queda aparte por ahora.
export async function GET(req: Request) {
  setTag('cron', 'send-newsletter')
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  try {
    const result = await sendNewsletterDigest()
    return NextResponse.json(result, { status: result.ok ? 200 : 500 })
  } catch (err) {
    captureError(err, { cron: 'send-newsletter' })
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
