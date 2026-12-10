import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'

export const runtime = 'nodejs'

// Avatar de iniciales para startups sin logo. Devuelve PNG (no SVG): Gmail y
// Outlook no muestran imágenes SVG en los correos.
export async function GET(req: NextRequest) {
  const name = (req.nextUrl.searchParams.get('name') ?? '').trim().slice(0, 80)
  const words = name.split(/\s+/).filter(Boolean)
  const initials = (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? 'N').slice(0, 2)).toUpperCase()

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#E8521A',
          color: '#FFFFFF',
          fontSize: 96,
          fontWeight: 700,
        }}
      >
        {initials}
      </div>
    ),
    {
      width: 192,
      height: 192,
      headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
    }
  )
}
