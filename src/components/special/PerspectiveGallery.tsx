'use client'

import { useState, type ReactNode } from 'react'

export default function PerspectiveGallery({ items, credit, theme, children }: {
  items: { label: string; src: string; alt: string; caption: string; width?: number; height?: number }[]
  credit: string
  theme: 'dark' | 'light'
  children: ReactNode
}) {
  const [n, setN] = useState(0)
  const item = items[n] ?? items[0]
  const two = (v: number) => String(v).padStart(2, '0')
  const count = item ? [`${two(items.indexOf(item) + 1)} / ${two(items.length)}`, item.caption || credit].filter(Boolean).join(' \u00a0 · \u00a0 ') : ''
  // Las otras vistas se piden al acercarse a los botones, para que el cambio sea inmediato.
  const warm = () => items.forEach((it) => { if (it.src) new Image().src = it.src })
  return (
    <div className="wrap split">
      <div>
        {children}
        <div className="buttons" onPointerEnter={warm} onFocus={warm}>
          {items.map((it, i) => (
            <button key={i} type="button" aria-pressed={i === n} data-theme={theme} onClick={() => setN(i)}>
              {it.label || two(i + 1)}
            </button>
          ))}
        </div>
      </div>
      {item && (
        <figure>
          {item.src && <img src={item.src} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" />}
          <figcaption aria-live="polite">{count}</figcaption>
        </figure>
      )}
    </div>
  )
}
