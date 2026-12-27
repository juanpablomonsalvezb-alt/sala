'use client'

import { useEffect, useState } from 'react'
import Unavailable from '@/components/preview/Unavailable'

export default function Entry() {
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    async function open() {
      const token = window.location.hash.slice(1)
      if (!token) return setFailed(true)
      // Se quita de la barra y del historial antes de cualquier otra cosa.
      window.history.replaceState(null, '', window.location.pathname)
      try {
        const res = await fetch('/api/preview/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        })
        if (!res.ok) return setFailed(true)
        const { id } = (await res.json()) as { id: string }
        window.location.replace(`/preview/${id}`)
      } catch {
        setFailed(true)
      }
    }
    const t = window.setTimeout(open, 0)
    window.addEventListener('hashchange', open)
    return () => { window.clearTimeout(t); window.removeEventListener('hashchange', open) }
  }, [])
  if (failed) return <Unavailable />
  return <p className="p-10 text-center text-[14px] text-[#555]" role="status">Abriendo la vista previa…</p>
}
