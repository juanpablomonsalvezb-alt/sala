// Cambia el token del enlace (que viaja tras "#" y no llega a los registros) por una
// cookie HttpOnly. No registra el cuerpo de la solicitud.
import { NextResponse } from 'next/server'
import { activeLink, cookieName } from '@/lib/preview/access'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { token?: unknown } | null
  const link = await activeLink(body?.token)
  if (!link) return NextResponse.json({ error: 'no disponible' }, { status: 404 })
  const res = NextResponse.json({ id: link.id })
  res.cookies.set(cookieName(link.id), body!.token as string, {
    httpOnly: true,
    sameSite: 'lax',
    secure: new URL(request.url).protocol === 'https:',
    path: '/',
    expires: new Date(link.expires_at),
  })
  return res
}
