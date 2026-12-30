'use client'

import { useState, type CSSProperties } from 'react'

export default function ImageComparison({ before, after, beforeLabel, afterLabel, initial, ratio, ariaLabel, priority }: {
  before: { src: string; alt: string }
  after: { src: string; alt: string }
  beforeLabel: string
  afterLabel: string
  initial: number
  ratio: string
  ariaLabel: string
  priority?: boolean
}) {
  const [x, setX] = useState(initial)
  const load = priority ? { loading: 'eager', fetchPriority: 'high' } as const : { loading: 'lazy', decoding: 'async' } as const
  return (
    <div className="pair" style={{ '--x': `${x}%`, aspectRatio: ratio.replace('/', ' / ') } as CSSProperties}>
      {after.src && <img src={after.src} alt={after.alt} {...load} />}
      {before.src && <img className="before" src={before.src} alt={before.alt} {...load} />}
      <i className="bar" />
      {beforeLabel && <span className="lab">{beforeLabel}</span>}
      {afterLabel && <span className="lab r">{afterLabel}</span>}
      <input aria-label={ariaLabel} type="range" value={x} onChange={(e) => setX(Number(e.target.value))} />
    </div>
  )
}
