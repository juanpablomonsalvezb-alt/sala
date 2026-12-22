'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { SEMILLERO_APPLY_DEADLINE, SEMILLERO_APPLY_FORM_URL, formatDeadlineLabel } from '@/lib/semillero-apply'
import { ARTS } from './apply-banner-art'
import styles from './apply-banner.module.css'

// Textos aprobados: son una promesa a los fundadores. No cambiarlos ni añadir cifras sin preguntar.
const DEFS = [
  { ln: '#0D0D0D', title: 'Tu ficha en Nebbuler', desc: 'Una página con logo, descripción, etapa, país y enlace a tu sitio.', t1: 'Página propia', t2: 'Etapa visible' },
  { ln: '#F3EFE8', title: 'En el boletín semanal', desc: 'Tu startup puede aparecer en el boletín que llega cada semana al correo.', t1: 'Boletín', t2: 'Cada semana' },
  { ln: '#0D0D0D', title: 'Fundador destacado', desc: 'Cada cierto tiempo, un fundador ocupa el banner de la portada con sus cifras.', t1: 'Portada', t2: 'Tus números' },
  { ln: '#0D0D0D', title: 'Tu historia, en columna', desc: 'Si tu caso lo merece, lo analizamos con criterio editorial propio.', t1: 'Análisis propio', t2: 'Independiente' },
  { ln: '#F3EFE8', title: 'Visible para inversionistas', desc: 'Tu ficha queda a la vista de fondos que siguen el ecosistema de la región.', t1: 'Fondos VC', t2: 'Ficha pública' },
  { ln: '#0D0D0D', title: 'Gratis y sin pagos', desc: 'Entrar no cuesta en la primera cohorte, y la cobertura nunca se compra.', t1: 'US$0', t2: 'Sin pagos editoriales' },
  { ln: '#0D0D0D', title: 'Portal de fundadores', desc: 'Acceso a la beta del portal exclusivo para fundadores del Semillero.', t1: 'Beta', t2: 'Solo fundadores' },
]
const N = DEFS.length
const SANS = "style=\"font-family:var(--font-sans),'Public Sans',sans-serif\""

const p2 = (n: number) => String(n).padStart(2, '0')

// Sello, matasellos, grano y número de cada pegatina (se dibuja encima de la ilustración).
function overlay(ln: string, n: string) {
  return `<rect width="200" height="140" fill="url(#vg)"/><rect width="200" height="140" filter="url(#gr)" opacity=".17" style="mix-blend-mode:multiply"/><rect x="5.5" y="5.5" width="189" height="129" fill="none" stroke="${ln}" stroke-opacity=".38" stroke-width=".9"/><g fill="none" stroke="${ln}" stroke-opacity=".5" stroke-width="1"><circle cx="164" cy="106" r="17"/><circle cx="164" cy="106" r="10"/><path d="M112 98q6-5 12 0t12 0t12 0M112 106q6-5 12 0t12 0t12 0M112 114q6-5 12 0t12 0t12 0"/></g><text ${SANS} font-size="4.3" font-weight="700" letter-spacing=".5" fill="${ln}" fill-opacity=".6"><textPath href="#pmk">NEBBULER · LATAM · 2026 · NEBBULER ·</textPath></text><text x="14" y="18" ${SANS} font-size="6" font-weight="700" letter-spacing="1.1" fill="${ln}" fill-opacity=".85">NEBBULER</text><text x="186" y="18" text-anchor="end" ${SANS} font-size="6.5" font-weight="700" fill="${ln}" fill-opacity=".85">N.º ${n}</text>`
}

const SVGS = DEFS.map((d, i) => ARTS[i] + overlay(d.ln, p2(i + 1)))

// Posición relativa de la pegatina i respecto de la activa (−3…3, en círculo).
function offOf(i: number, a: number) {
  const d = (i - a + N) % N
  return d > 3 ? d - N : d
}

import { trackEvent } from '@/lib/analytics'

export default function SemilleroApplyBanner({
  theme = 'light',
  deadline = SEMILLERO_APPLY_DEADLINE,
  formUrl = SEMILLERO_APPLY_FORM_URL,
}: {
  theme?: 'light' | 'dark'
  deadline?: string
  formUrl?: string
}) {
  const router = useRouter()
  const [{ active, prev }, setPos] = useState({ active: 0, prev: 0 })
  const [paused, setPaused] = useState(false)
  const [launching, setLaunching] = useState(false)
  const [reduce, setReduce] = useState(false)
  const [now, setNow] = useState<number | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const end = Date.parse(deadline)
  const dateLabel = formatDeadlineLabel(deadline)

  const go = useCallback((n: number) => setPos((s) => ({ active: n, prev: s.active })), [])

  // Reloj: solo en el cliente, tras montar (evita errores de hidratación).
  useEffect(() => {
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduce(mq.matches)
    const onChange = () => setReduce(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Giro automático cada 5 s; se detiene con cursor/foco encima, durante la nebulosa y con movimiento reducido.
  useEffect(() => {
    if (reduce || paused || launching) return
    const id = setInterval(() => setPos((s) => ({ active: (s.active + 1) % N, prev: s.active })), 5000)
    return () => clearInterval(id)
  }, [reduce, paused, launching])

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  // Si el navegador restaura la página desde caché (botón atrás), no dejar la nebulosa abierta.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setLaunching(false) }
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [])

  const diff = now === null ? null : Math.max(0, end - now)
  const closed = diff !== null && diff <= 0

  function onCta() {
    if (launching || closed) return
    trackEvent('postular_click')
    if (reduce) { router.push(formUrl); return }
    setLaunching(true)
    timer.current = setTimeout(() => router.push(formUrl), 1600)
  }

  const ring = (
    <g className={styles.rg}>
      <circle className={styles.ringStroke} cx="380" cy="380" r="360" strokeDasharray="2 10" />
      <circle className={styles.ringStroke} cx="380" cy="380" r="280" />
      <circle className={styles.ringStroke} cx="380" cy="380" r="200" strokeDasharray="1 7" />
    </g>
  )

  return (
    <section
      id="postular-semillero"
      aria-labelledby="postular-semillero-h"
      data-theme={theme}
      className={`${styles.sp} ${launching ? styles.launching : ''}`}
    >
      <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <pattern id="hh" width="3.6" height="3.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V3.6" stroke="#000" strokeWidth=".9" strokeOpacity=".28" /></pattern>
          <pattern id="hw" width="3.6" height="3.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V3.6" stroke="#fff" strokeWidth=".8" strokeOpacity=".45" /></pattern>
          <radialGradient id="vg" cx="50%" cy="48%" r="75%"><stop offset="55%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity=".32" /></radialGradient>
          <filter id="gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" /><feColorMatrix type="saturate" values="0" /></filter>
          <path id="pmk" d="M164 106m-13 0a13 13 0 1 1 26 0a13 13 0 1 1 -26 0" />
        </defs>
      </svg>
      <svg aria-hidden="true" width="760" height="760" viewBox="0 0 760 760" className={`${styles.rings} ${styles.ringsA}`}>{ring}</svg>
      <svg aria-hidden="true" width="760" height="760" viewBox="0 0 760 760" className={`${styles.rings} ${styles.ringsB}`}>{ring}</svg>

      <div className={styles.eyebrow}><span aria-hidden="true">✱</span>Postulaciones al Semillero · Primera cohorte</div>
      <h2 id="postular-semillero-h" className={styles.heading}>¿Construyes en <mark>LATAM</mark>?<br />Nebbuler ya cuenta tu región.</h2>

      <div
        className={styles.stage}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {DEFS.map((c, i) => {
          const off = offOf(i, active)
          const jump = Math.abs(off - offOf(i, prev)) > 2
          const ab = Math.abs(off)
          const hid = ab > 2
          const sc = off === 0 ? 1.08 : 1 - ab * 0.04
          return (
            <div
              key={c.title}
              className={styles.card}
              style={{
                transform: `translateX(calc(var(--sp-step) * ${off})) translateY(${off * off * 16}px) rotate(${off * 7}deg) scale(${sc})`,
                zIndex: 10 - ab * 2,
                opacity: hid ? 0 : 1,
                visibility: hid ? 'hidden' : 'visible',
                transition: jump ? 'none' : 'transform .6s cubic-bezier(.3,.9,.3,1),opacity .4s',
              }}
            >
              <div className={styles.stw}>
                <button type="button" className={styles.stk} aria-label={c.title} onClick={() => go(i)}>
                  <svg aria-hidden="true" viewBox="0 0 200 140" width="200" height="140" dangerouslySetInnerHTML={{ __html: SVGS[i] }} />
                  <span className={styles.ttl}>{c.title}</span>
                  <span className={styles.dsc}>{c.desc}</span>
                </button>
                <div className={styles.chips} style={{ opacity: off === 0 ? 1 : 0 }}>
                  <span className={styles.chp}>{c.t1}</span>
                  <span className={styles.chp}>{c.t2}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className={styles.ctaWrap}>
        <button type="button" className={styles.cta} onClick={onCta} disabled={closed}>
          {closed ? 'Postulaciones cerradas' : <>Postular mi startup <span aria-hidden="true">→</span></>}
        </button>
        {!closed && (
          <div className={styles.count} aria-live="off">
            {diff === null ? (
              <>Cierra en <b>-- d</b> · -- h · -- min · -- s</>
            ) : (
              <>Cierra en <b>{p2(Math.floor(diff / 864e5))} d</b> · {p2(Math.floor(diff / 36e5) % 24)} h · {p2(Math.floor(diff / 6e4) % 60)} min · {p2(Math.floor(diff / 1e3) % 60)} s</>
            )}
          </div>
        )}
        <div className={styles.date}>{closed ? `Cerraron el ${dateLabel.charAt(0).toLowerCase()}${dateLabel.slice(1)}` : dateLabel}</div>
      </div>

      <div className={styles.nebula} aria-hidden="true">
        <div className={`${styles.neb} ${styles.nebLayer1}`} />
        <div className={`${styles.neb2} ${styles.nebLayer2}`} />
        <div className={`${styles.blob} ${styles.nebBlob}`} />
        <div className={styles.nebCore} />
        <div className={`${styles.star} ${styles.nebStars}`} />
        <div className={styles.nebShade} />
        <div className={styles.nebTxtWrap}>
          <div className={styles.nebTitle}>Abriendo el formulario…</div>
          <div className={styles.nebSub}>Tu startup, en el Semillero de Nebbuler.</div>
        </div>
      </div>
    </section>
  )
}
