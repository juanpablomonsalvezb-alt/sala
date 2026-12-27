'use client'

import { useState, type ReactNode } from 'react'

export default function PerspectiveGallery({ items, credit, theme, children }: {
  items: { label: string; src: string; alt: string; caption: string }[]
  credit: string
  theme: 'dark' | 'light'
  children: ReactNode
}) {
  const [n, setN] = useState(0)
  const item = items[n] ?? items[0]
  const two = (v: number) => String(v).padStart(2, '0')
  const count = item ? [`${two(items.indexOf(item) + 1)} / ${two(items.length)}`, item.caption || credit].filter(Boolean).join(' \u00a0 · \u00a0 ') : ''
  return (
    <div className="wrap split">
      <div>
        {children}
        <div className="buttons">
          {items.map((it, i) => (
            <button key={i} type="button" aria-pressed={i === n} data-theme={theme} onClick={() => setN(i)}>
              {it.label || two(i + 1)}
            </button>
          ))}
        </div>
      </div>
      {item && (
        <figure>
          {item.src && <img src={item.src} alt={item.alt} />}
          <figcaption aria-live="polite">{count}</figcaption>
        </figure>
      )}
    </div>
  )
}
