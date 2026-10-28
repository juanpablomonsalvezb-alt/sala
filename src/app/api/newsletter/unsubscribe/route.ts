import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

// sala_newsletter_subscribers tenía unsubscribe_token desde que se creó la
// tabla, pero ninguna ruta lo consumía todavía — el link de baja del correo
// hubiera apuntado a un 404. GET para el click humano, POST para el
// one-click unsubscribe que mandan Gmail/Outlook vía List-Unsubscribe-Post.

async function handle(token: string) {
  if (!token || token.length < 20) return { ok: false }
  const supabase = createServiceClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any

  const { data, error } = await db
    .from('sala_newsletter_subscribers')
    .update({ unsubscribed_at: new Date().toISOString() })
    .eq('unsubscribe_token', token)
    .is('unsubscribed_at', null)
    .select('id')
    .maybeSingle()

  return { ok: !error && !!data }
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token') ?? ''
  const { ok } = await handle(token)
  return htmlResponse(
    ok
      ? 'Listo, te diste de baja del boletín de Nebbuler. No vas a recibir más correos.'
      : 'Este link ya fue usado o no es válido.',
    ok
  )
}

export async function POST(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token') ?? ''
  const { ok } = await handle(token)
  return NextResponse.json(ok ? { ok: true } : { error: 'token_invalid' }, { status: ok ? 200 : 400 })
}

function htmlResponse(message: string, success: boolean): NextResponse {
  const accentColor = success ? '#121212' : '#FF4F00'
  const body = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nebbuler — Cancelar suscripción</title>
</head>
<body style="margin:0;padding:40px 20px;background:#F7F7F7;font-family:Georgia,serif;text-align:center;">
  <div style="background:#FFFFFF;max-width:480px;margin:0 auto;padding:0;">
    <div style="height:4px;background:#FF4F00;"></div>
    <div style="padding:48px 40px;">
      <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:10px;font-weight:bold;letter-spacing:3px;color:#999999;text-transform:uppercase;">NEBBULER</p>
      <p style="font-size:15px;color:${accentColor};line-height:1.7;margin:16px 0 28px;font-family:Arial,sans-serif;">${message}</p>
      <a href="https://nebbuler.com"
         style="display:inline-block;background:#121212;color:#FFFFFF;font-family:Arial,sans-serif;font-size:10px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;padding:12px 24px;text-decoration:none;">
        Ir a Nebbuler &rarr;
      </a>
    </div>
  </div>
</body>
</html>`
  return new NextResponse(body, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
