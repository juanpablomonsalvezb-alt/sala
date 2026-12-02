'use client'

import { useEffect, useState } from 'react'
import { NebbulerWordmark } from './nebbuler-wordmark'

const SEEN_KEY = 'nbb-intro-seen'

// Duraciones en ms. Reduced motion usa una versión corta, solo fade.
const DURATIONS = {
  full: { enter: 450, hold: 550, exit: 400 },
  reduced: { enter: 1, hold: 500, exit: 250 },
}

type Phase = 'hidden' | 'enter' | 'hold' | 'exit'

/**
 * Splash de bienvenida — una sola vez por navegador, en la primera carga
 * real del sitio (no en navegación cliente entre páginas, porque este
 * componente vive en el root layout y no se remonta al cambiar de ruta).
 * Se guarda el flag en localStorage apenas arranca la animación, así que
 * aunque el usuario navegue antes de que termine, no vuelve a aparecer.
 */
export function IntroSplash() {
  const [phase, setPhase] = useState<Phase>('hidden')

  useEffect(() => {
    if (typeof window === 'undefined') return
    let seen = true
    try {
      seen = Boolean(localStorage.getItem(SEEN_KEY))
    } catch {
      // Storage bloqueado (modo privado, etc.) — no insistir, no mostrar.
      return
    }
    if (seen) return

    try {
      localStorage.setItem(SEEN_KEY, '1')
    } catch {
      return
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const d = reduced ? DURATIONS.reduced : DURATIONS.full

    document.body.style.overflow = 'hidden'
    setPhase('enter')
    const t1 = setTimeout(() => setPhase('hold'), d.enter)
    const t2 = setTimeout(() => setPhase('exit'), d.enter + d.hold)
    const t3 = setTimeout(() => {
      setPhase('hidden')
      document.body.style.overflow = ''
    }, d.enter + d.hold + d.exit)

    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3)
      document.body.style.overflow = ''
    }
  }, [])

  if (phase === 'hidden') return null

  const visible = phase === 'enter' || phase === 'hold'

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-[#F6F4F1] transition-opacity ease-out"
      style={{ opacity: visible ? 1 : 0, transitionDuration: '400ms' }}
      aria-hidden="true"
    >
      <div
        className="flex flex-col items-center gap-5 transition-all ease-out"
        style={{
          opacity: phase === 'enter' ? 0 : 1,
          transform: phase === 'enter' ? 'scale(0.92)' : 'scale(1)',
          transitionDuration: '450ms',
        }}
      >
        <NebbulerWordmark size={40} variant="dark" />
        <div
          className="h-[2px] bg-[#FF4F00] transition-all ease-out"
          style={{
            width: phase === 'enter' ? 0 : 64,
            transitionDuration: '450ms',
            transitionDelay: '80ms',
          }}
        />
      </div>
    </div>
  )
}
