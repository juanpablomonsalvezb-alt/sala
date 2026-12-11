// Portada para redes (IG/FB) de una columna: plantilla fija de Nebbuler con
// kicker + titular + bajada y un fondo elegido cada vez. POST multipart →
// PNG 1080x1440 (3:4). Solo para el creador oficial.

import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

const W = 1080
const H = 1440
const ORANGE = '#E8602C'
const MAX_BG_BYTES = 4 * 1024 * 1024

const fontPath = (name: string) => path.join(process.cwd(), 'src/assets/fonts', name)

const STAR =
  'M239.9 66 C251.9 250, 299.9 299.1, 479.9 311.4 C299.9 323.7, 251.9 372.8, 239.9 556.8 ' +
  'C228 372.8, 180 323.7, 0 311.4 C180 299.1, 228 250, 239.9 66 Z'

function titleSize(len: number) {
  if (len <= 50) return 80
  if (len <= 80) return 72
  if (len <= 110) return 64
  return 56
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return new Response('No autorizado', { status: 401 })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: creator } = await (supabase as any)
    .from('sala_creators')
    .select('is_official')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!creator?.is_official) return new Response('Prohibido', { status: 403 })

  const form = await request.formData()
  const kicker = String(form.get('kicker') ?? '').slice(0, 60)
  const title = String(form.get('title') ?? '').slice(0, 140)
  const subtitle = String(form.get('subtitle') ?? '').slice(0, 320)
  const dim = Math.min(0.9, Math.max(0, Number(form.get('dim') ?? 0.35)))
  const bg = form.get('bg')
  const clampPct = (v: FormDataEntryValue | null) => Math.min(100, Math.max(0, Number(v ?? 50) || 0))
  const posX = clampPct(form.get('posX'))
  const posY = clampPct(form.get('posY'))

  let bgSrc: string | null = null
  if (bg instanceof File && bg.size > 0) {
    if (bg.size > MAX_BG_BYTES) return new Response('Fondo demasiado pesado', { status: 413 })
    const mime = bg.type === 'image/png' ? 'image/png' : 'image/jpeg'
    bgSrc = `data:${mime};base64,${Buffer.from(await bg.arrayBuffer()).toString('base64')}`
  }

  const [bold, mono, monoMed] = await Promise.all([
    readFile(fontPath('LibreBaskerville-700.woff')),
    readFile(fontPath('JetBrainsMono-400.woff')),
    readFile(fontPath('JetBrainsMono-500.woff')),
  ])

  return new ImageResponse(
    (
      <div
        style={{
          width: W,
          height: H,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#0d0d0f',
          position: 'relative',
          padding: '85px 61px 150px',
        }}
      >
        {bgSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={bgSrc}
            alt=""
            width={W}
            height={H}
            style={{ position: 'absolute', top: 0, left: 0, width: W, height: H, objectFit: 'cover', objectPosition: `${posX}% ${posY}%` }}
          />
        )}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: W,
            height: H,
            display: 'flex',
            background: `linear-gradient(180deg, rgba(8,8,10,${dim * 0.6}) 0%, rgba(8,8,10,${dim}) 45%, rgba(8,8,10,${Math.min(0.95, dim + 0.45)}) 100%)`,
          }}
        />

        <div style={{ display: 'flex', alignItems: 'flex-start', position: 'relative' }}>
          <div style={{ display: 'flex', fontFamily: 'Libre Baskerville', fontWeight: 700, fontSize: 58, color: '#fff', letterSpacing: -1 }}>
            Nebbuler<span style={{ color: ORANGE }}>.</span>
          </div>
          <svg width="38" height="40" viewBox="0 0 527 557" style={{ marginLeft: -168, marginTop: -30 }}>
            <path d={STAR} fill={ORANGE} />
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
          {kicker && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', fontFamily: 'JetBrains Mono', fontWeight: 500, fontSize: 24, letterSpacing: 7, color: ORANGE, textTransform: 'uppercase' }}>
                {kicker}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginTop: 14, marginBottom: 18 }}>
                <div style={{ width: 90, height: 2, background: ORANGE }} />
                <svg width="22" height="24" viewBox="0 0 527 557" style={{ marginLeft: 4 }}>
                  <path d={STAR} fill={ORANGE} />
                </svg>
              </div>
            </div>
          )}
          <div
            style={{
              display: 'flex',
              fontFamily: 'Libre Baskerville',
              fontWeight: 700,
              fontSize: titleSize(title.length),
              lineHeight: 1.02,
              color: '#fff',
              textTransform: 'uppercase',
              maxWidth: 940,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: 30 }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 26 }}>
                <div style={{ width: 800, height: 2, background: ORANGE }} />
                <svg width="30" height="32" viewBox="0 0 527 557" style={{ marginLeft: 6 }}>
                  <path d={STAR} fill={ORANGE} />
                </svg>
              </div>
              <div style={{ display: 'flex', fontFamily: 'JetBrains Mono', fontWeight: 400, fontSize: 25, lineHeight: 1.5, color: '#e9e9ea', maxWidth: 920 }}>
                {subtitle}
              </div>
            </div>
          )}
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: 'Libre Baskerville', data: bold, weight: 700, style: 'normal' },
        { name: 'JetBrains Mono', data: mono, weight: 400, style: 'normal' },
        { name: 'JetBrains Mono', data: monoMed, weight: 500, style: 'normal' },
      ],
      headers: { 'Cache-Control': 'no-store' },
    }
  )
}
