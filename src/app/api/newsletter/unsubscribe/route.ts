import { NextRequest, NextResponse } from 'next/server'
import { unsubscribeLegacy, unsubscribeSigned } from '@/lib/newsletter'

export const runtime = 'nodejs'

// POST: baja de un clic que mandan Gmail/Outlook (List-Unsubscribe-Post).
// GET: un enlace firmado (`t`) lleva a /baja para confirmar (así los
// escáneres de enlaces no dan de baja a nadie por visitar la URL). El `token`
// antiguo (correos previos al HMAC) conserva su comportamiento anterior.

export async function POST(request: NextRequest) {
  const signed = request.nextUrl.searchParams.get('t')
  const legacy = request.nextUrl.searchParams.get('token')
  const ok = signed ? await unsubscribeSigned(signed) : legacy ? await unsubscribeLegacy(legacy) : false
  return NextResponse.json(ok ? { ok: true } : { error: 'token_invalid' }, { status: ok ? 200 : 400 })
}

export async function GET(request: NextRequest) {
  const signed = request.nextUrl.searchParams.get('t')
  if (signed) return NextResponse.redirect(new URL(`/baja?t=${encodeURIComponent(signed)}`, request.url))

  const legacy = request.nextUrl.searchParams.get('token') ?? ''
  const ok = await unsubscribeLegacy(legacy)
  return new NextResponse(
    `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Nebbuler — Cancelar suscripción</title></head>
<body style="margin:0;padding:40px 20px;background:#F7F7F7;font-family:Arial,sans-serif;text-align:center;"><div style="background:#fff;max-width:480px;margin:0 auto;padding:48px 40px;border-top:4px solid #E8521A;">
<p style="font-size:15px;line-height:1.7;margin:0 0 24px;">${ok ? 'Listo, te diste de baja del boletín de Nebbuler. No vas a recibir más correos.' : 'Este link ya fue usado o no es válido.'}</p>
<a href="https://nebbuler.com" style="color:#E8521A;font-weight:bold;">Ir a Nebbuler</a></div></body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  )
}
