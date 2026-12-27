'use client'

import { useState, type CSSProperties } from 'react'

export default function ImageComparison({ before, after, beforeLabel, afterLabel, initial, ratio, ariaLabel }: {
  before: { src: string; alt: string }
  after: { src: string; alt: string }
  beforeLabel: string
  afterLabel: string
  initial: number
  ratio: string
  ariaLabel: string
}) {
  const [x, setX] = useState(initial)
  return (
    <div className="pair" style={{ '--x': `${x}%`, aspectRatio: ratio.replace('/', ' / ') } as CSSProperties}>
      {after.src && <img src={after.src} alt={after.alt} />}
      {before.src && <img className="before" src={before.src} alt={before.alt} />}
      <i className="bar" />
      {beforeLabel && <span className="lab">{beforeLabel}</span>}
      {afterLabel && <span className="lab r">{afterLabel}</span>}
      <input aria-label={ariaLabel} type="range" value={x} onChange={(e) => setX(Number(e.target.value))} />
    </div>
  )
}
