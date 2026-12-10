import { ImageResponse } from 'next/og'
import { getSemilleroProfile, stageLabel } from '@/lib/semillero'

export const alt = 'Ficha del Semillero de Nebbuler'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const revalidate = 300

// Imagen para compartir en LinkedIn y X: ficha de catálogo con el nombre y
// qué hace la startup. Sin imágenes remotas, para que nunca falle el render.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = (await getSemilleroProfile(slug))?.project
  const name = p?.name ?? 'Semillero'
  const tagline = p?.tagline ?? 'Startups que están empezando en LATAM'
  const meta = p ? [p.countryName, p.sector, stageLabel(p.stage)].filter(Boolean).join('  /  ') : ''

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#F6F4F1', padding: 40 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#FBF9F4', border: '4px solid #14161A', padding: '44px 56px', boxShadow: '12px 12px 0 #14161A' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, letterSpacing: 4, textTransform: 'uppercase', color: '#5B6068' }}>
            <span>Semillero · Ficha {p ? `N.º ${String(p.number).padStart(3, '0')}` : ''}</span>
            <span style={{ color: '#FF4F00' }}>Nebbuler.</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: name.length > 22 ? 72 : 96, fontWeight: 700, color: '#14161A', lineHeight: 1.05, display: 'flex' }}>{name}</div>
            <div style={{ fontSize: 38, color: '#2A2D33', marginTop: 24, lineHeight: 1.3, display: 'flex' }}>{tagline.length > 120 ? `${tagline.slice(0, 117)}…` : tagline}</div>
          </div>
          <div style={{ display: 'flex', fontSize: 26, letterSpacing: 3, textTransform: 'uppercase', color: '#14161A', borderTop: '3px dashed #14161A', paddingTop: 24 }}>{meta}</div>
        </div>
      </div>
    ),
    size
  )
}
