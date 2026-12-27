'use client'

import { useState } from 'react'

export default function ShareRow({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const u = encodeURIComponent(url)
  return (
    <div className="share">
      <span>Compartir</span>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a href={`https://twitter.com/intent/tweet?url=${u}&text=${encodeURIComponent(title)}`} target="_blank" rel="noopener noreferrer">X</a>
      <button
        type="button"
        onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true)).catch(() => {})}
      >
        {copied ? 'Copiado' : 'Copiar enlace'}
      </button>
    </div>
  )
}
