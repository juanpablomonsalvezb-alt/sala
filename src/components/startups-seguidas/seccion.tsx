'use client'

import { useEffect, useRef, useState } from 'react'
import { trackEvent } from '@/lib/analytics'
import type { Destino, StartupSeguida } from '@/lib/startups-seguidas-shared'
import type { Nebulosa } from './nebulosa'
import s from './seccion.module.css'
import Tarjeta from './tarjeta'

const INTERVALO = 7000

export default function StartupsSeguidas({ items }: { items: StartupSeguida[] }) {
  const [sel, setSel] = useState(items[0].slug)
  const [auto, setAuto] = useState(true)
  const [calma, setCalma] = useState(false)
  const [sinGl, setSinGl] = useState(false)
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const escena = useRef<HTMLDivElement>(null)
  const nebulosa = useRef<Nebulosa | null>(null)
  const actual = useRef(sel)
  const cursor = useRef(false)
  const foco = useRef(false)
  const visible = useRef(false)

  useEffect(() => {
    actual.current = sel
    nebulosa.current?.ir(sel)
  }, [sel])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const aplicar = () => {
      setCalma(mq.matches)
      nebulosa.current?.calma(mq.matches)
      if (mq.matches) setAuto(false)
    }
    aplicar()
    mq.addEventListener('change', aplicar)
    return () => mq.removeEventListener('change', aplicar)
  }, [])

  // Carga diferida de la nebulosa y registro de visibilidad.
  useEffect(() => {
    let vivo = true
    let pedida = false
    const vista = new IntersectionObserver((e) => { visible.current = e[0].isIntersecting })
    const carga = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting || pedida) return
      pedida = true
      carga.disconnect()
      import('./nebulosa')
        .then(({ crearNebulosa }) => {
          if (!vivo || !canvas.current || !escena.current) return
          nebulosa.current = crearNebulosa({
            canvas: canvas.current,
            escena: escena.current,
            items,
            inicial: actual.current,
            calma: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            alFallar: setSinGl,
          })
          if (!nebulosa.current) setSinGl(true)
        })
        .catch(() => vivo && setSinGl(true))
    }, { rootMargin: '300px 0px' })
    if (root.current) {
      vista.observe(root.current)
      carga.observe(root.current)
    }
    return () => {
      vivo = false
      vista.disconnect()
      carga.disconnect()
      nebulosa.current?.destruir()
      nebulosa.current = null
    }
  }, [items])

  useEffect(() => {
    if (!auto || calma || items.length < 2) return
    const t = setInterval(() => {
      if (cursor.current || foco.current || !visible.current || document.hidden) return
      setSel((v) => items[(items.findIndex((i) => i.slug === v) + 1) % items.length].slug)
    }, INTERVALO)
    return () => clearInterval(t)
  }, [auto, calma, items])

  const medir = (startup: string, destino: Destino) => trackEvent('startup_seguida_click', { startup, destino })

  return (
    <section
      ref={root}
      aria-labelledby="h-seguidas"
      className={`${s.ambito} ${s.seccion} ${sinGl ? s.sinGl : ''}`}
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect()
        nebulosa.current?.puntero(((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1)
      }}
    >
      <canvas ref={canvas} aria-hidden="true" className={s.lienzo} />

      <div className={s.cuerpo}>
        <div className={s.columna}>
          <h2 id="h-seguidas" className={s.titulo}>Startups que seguimos <span>de cerca</span></h2>
          <div
            className={s.recuadro}
            onMouseEnter={() => { cursor.current = true }}
            onMouseLeave={() => { cursor.current = false }}
            onFocus={() => { foco.current = true }}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) foco.current = false }}
          >
            {items.map((item) => (
              <div key={item.slug} hidden={item.slug !== sel} data-tarjeta={item.slug}>
                <Tarjeta item={item} alPulsar={(destino) => medir(item.slug, destino)} />
              </div>
            ))}
          </div>
        </div>
        <div ref={escena} className={s.escena} />
      </div>

      <nav aria-label="Startups" className={s.barra}>
        {items.map((item) => {
          const on = item.slug === sel
          return (
            <button
              key={item.slug}
              type="button"
              aria-pressed={on}
              className={s.pestana}
              style={on ? { background: item.colores.pestana, borderColor: item.colores.pestana, color: '#0D0D0D' } : undefined}
              onClick={() => { setAuto(false); setSel(item.slug) }}
            >
              {item.nombre}
            </button>
          )
        })}
        {!calma && (
          <button type="button" className={s.pausa} onClick={() => setAuto((v) => !v)}>
            {auto ? 'Pausar recorrido' : 'Reanudar recorrido'}
          </button>
        )}
      </nav>
    </section>
  )
}
