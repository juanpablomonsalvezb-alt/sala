'use client'

import { useEffect, useRef, useState } from 'react'

type PostOption = { id: string; title: string; cover_image_url: string | null }

// Reduce el fondo antes de subirlo: el límite de body en Vercel es 4.5MB.
async function shrink(file: Blob): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  // No recorta: el encuadre (arriba/abajo, izquierda/derecha) lo decide el servidor.
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * scale)
  const h = Math.round(bmp.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  return new Promise((res) => canvas.toBlob((b) => res(b!), 'image/jpeg', 0.88))
}

export default function KitSocialClient({ posts }: { posts: PostOption[] }) {
  const [postId, setPostId] = useState('')
  const [kicker, setKicker] = useState('')
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [dim, setDim] = useState(0.35)
  const [posX, setPosX] = useState(50)
  const [posY, setPosY] = useState(50)
  const fileRef = useRef<HTMLInputElement>(null)
  const [bg, setBg] = useState<Blob | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [captions, setCaptions] = useState<{ instagram: string; facebook: string } | null>(null)
  const [capBusy, setCapBusy] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const seq = useRef(0)

  // Vista previa: re-renderiza en el servidor con debounce.
  useEffect(() => {
    if (!title.trim()) return
    const mine = ++seq.current
    const t = setTimeout(async () => {
      setBusy(true)
      setError(null)
      try {
        const fd = new FormData()
        fd.set('kicker', kicker)
        fd.set('title', title)
        fd.set('subtitle', subtitle)
        fd.set('dim', String(dim))
        fd.set('posX', String(posX))
        fd.set('posY', String(posY))
        if (bg) fd.set('bg', bg, 'bg.jpg')
        const res = await fetch('/api/social/card', { method: 'POST', body: fd })
        if (!res.ok) throw new Error(await res.text() || `Error ${res.status}`)
        const url = URL.createObjectURL(await res.blob())
        if (mine === seq.current) setPreview((old) => { if (old) URL.revokeObjectURL(old); return url })
      } catch (e) {
        if (mine === seq.current) setError(e instanceof Error ? e.message : 'Error al generar')
      } finally {
        if (mine === seq.current) setBusy(false)
      }
    }, 600)
    return () => clearTimeout(t)
  }, [kicker, title, subtitle, dim, bg, posX, posY])

  async function pickPost(id: string) {
    setPostId(id)
    setCaptions(null)
    const p = posts.find((x) => x.id === id)
    if (!p) return
    setTitle(p.title)
    setPosX(50)
    setPosY(50)
    if (p.cover_image_url) {
      try {
        const r = await fetch(p.cover_image_url)
        setBg(await shrink(await r.blob()))
      } catch { /* si la portada no se puede leer, el usuario sube otra */ }
    }
  }

  async function onFile(f: File | undefined) {
    if (!f) return
    setError(null)
    try {
      setBg(await shrink(f))
      setPosX(50)
      setPosY(50)
    } catch {
      setError('No se pudo leer esa imagen. Prueba con un JPG o PNG.')
    }
  }

  async function genCaptions() {
    setCapBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/social/captions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId }),
      })
      const raw = await res.text()
      let json: { error?: string; instagram?: string; facebook?: string } = {}
      try { json = JSON.parse(raw) } catch { /* respuesta vacía o no JSON */ }
      if (!res.ok || !json.instagram) throw new Error(json.error ?? `Error ${res.status}: ${raw.slice(0, 200) || 'respuesta vacía'}`)
      setCaptions({ instagram: json.instagram ?? '', facebook: json.facebook ?? '' })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al generar textos')
    } finally {
      setCapBusy(false)
    }
  }

  function copy(key: 'instagram' | 'facebook') {
    navigator.clipboard.writeText(captions![key])
    setCopied(key)
    setTimeout(() => setCopied(null), 1500)
  }

  const input = 'w-full rounded border border-[#DEDEDE] bg-white px-3 py-2 text-sm'

  return (
    <div className="flex-1 overflow-y-auto">
    <div className="mx-auto max-w-5xl p-6 pb-16">
      <h1 className="mb-1 text-xl font-semibold">Kit social</h1>
      <p className="mb-6 text-sm text-[#666]">Portada 3:4 para Instagram y Facebook, más los textos de cada red.</p>

      <div className="grid gap-8 md:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <label className="block text-sm">Columna (opcional, precarga título y fondo)
            <select className={input} value={postId} onChange={(e) => pickPost(e.target.value)}>
              <option value="">— elegir —</option>
              {posts.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </label>
          <label className="block text-sm">Texto superior
            <input className={input} value={kicker} onChange={(e) => setKicker(e.target.value)} placeholder="LATAM Q3 - FONDEO" maxLength={60} />
          </label>
          <label className="block text-sm">Titular
            <textarea className={input} rows={3} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} />
          </label>
          <label className="block text-sm">Texto inferior
            <textarea className={input} rows={4} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={320} />
          </label>
          <div className="text-sm">
            Fondo
            <div className="mt-1 flex items-center gap-3">
              <button type="button" onClick={() => fileRef.current?.click()} className="rounded border border-[#DEDEDE] bg-white px-3 py-2 text-sm">
                Subir otra imagen
              </button>
              <span className="text-xs text-[#888]">{bg ? 'Imagen cargada' : 'Sin imagen: se usa la portada de la columna'}</span>
            </div>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = '' }} />
          </div>
          <label className="block text-sm">Mover horizontal: {posX < 45 ? 'izquierda' : posX > 55 ? 'derecha' : 'centro'}
            <input type="range" min={0} max={100} step={1} value={posX} onChange={(e) => setPosX(Number(e.target.value))} className="w-full" disabled={!bg} />
          </label>
          <label className="block text-sm">Mover vertical: {posY < 45 ? 'arriba' : posY > 55 ? 'abajo' : 'centro'}
            <input type="range" min={0} max={100} step={1} value={posY} onChange={(e) => setPosY(Number(e.target.value))} className="w-full" disabled={!bg} />
          </label>
          {bg && (posX !== 50 || posY !== 50) && (
            <button type="button" onClick={() => { setPosX(50); setPosY(50) }} className="text-xs underline">Centrar imagen</button>
          )}
          <label className="block text-sm">Oscurecer fondo: {Math.round(dim * 100)}%
            <input type="range" min={0} max={0.85} step={0.05} value={dim} onChange={(e) => setDim(Number(e.target.value))} className="w-full" />
          </label>

          <button
            type="button"
            disabled={!postId || capBusy}
            onClick={genCaptions}
            className="rounded bg-[#121212] px-4 py-2 text-sm text-white disabled:opacity-40"
          >
            {capBusy ? 'Redactando…' : 'Generar textos IG y FB'}
          </button>
          {!postId && <p className="text-xs text-[#888]">Elige una columna para generar los textos.</p>}

          {captions && (['instagram', 'facebook'] as const).map((k) => (
            <div key={k}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium">{k === 'instagram' ? 'Instagram' : 'Facebook'}</span>
                <button type="button" onClick={() => copy(k)} className="text-xs underline">{copied === k ? 'Copiado' : 'Copiar'}</button>
              </div>
              <textarea
                className={input}
                rows={k === 'instagram' ? 7 : 9}
                value={captions[k]}
                onChange={(e) => setCaptions({ ...captions, [k]: e.target.value })}
              />
            </div>
          ))}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <div>
          <div className="aspect-[3/4] w-full overflow-hidden rounded border border-[#DEDEDE] bg-[#0d0d0f]">
            {preview && /* eslint-disable-next-line @next/next/no-img-element */ <img src={preview} alt="Vista previa" className="h-full w-full" />}
          </div>
          <p className="mt-2 text-xs text-[#888]">{busy ? 'Generando…' : preview ? '1080×1440 px' : 'Escribe un titular para ver la vista previa.'}</p>
          {preview && (
            <a href={preview} download="nebbuler-portada.png" className="mt-3 inline-block rounded bg-[#E8602C] px-4 py-2 text-sm text-white">
              Descargar PNG
            </a>
          )}
        </div>
      </div>
    </div>
    </div>
  )
}
