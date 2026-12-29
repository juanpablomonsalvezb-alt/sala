'use client'

import { useId, useState } from 'react'
import { Imagen } from '@/components/startups-seguidas/tarjeta'
import { subirImagen } from '../_actions'

const TIPOS = ['image/png', 'image/jpeg', 'image/webp']
const MAX_ORIGINAL = 8 * 1024 * 1024
const MAX_FINAL = 900 * 1024

/** Reduce y recodifica en el navegador: pesa menos y se descartan los metadatos. */
async function optimizar(file: File, ancho: number, alto: number): Promise<File> {
  const img = await createImageBitmap(file)
  const k = Math.min(1, ancho / img.width, alto / img.height)
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.max(1, Math.round(img.width * k))
  lienzo.height = Math.max(1, Math.round(img.height * k))
  lienzo.getContext('2d')!.drawImage(img, 0, 0, lienzo.width, lienzo.height)
  for (const calidad of [0.85, 0.7, 0.55]) {
    const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, 'image/webp', calidad))
    // Si el navegador no sabe crear WebP devuelve PNG, que también se acepta.
    if (blob && blob.size <= MAX_FINAL) return new File([blob], 'imagen', { type: blob.type })
  }
  throw new Error('No pude dejar la imagen por debajo de 900 KB. Usa una más liviana.')
}

export default function CampoImagen({ titulo, ayuda, url, ancho, alto, vacio, alCambiar }: {
  titulo: string; ayuda: string; url: string; ancho: number; alto: number; vacio: string; alCambiar: (url: string) => void
}) {
  const id = useId()
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')

  async function elegir(file: File) {
    setError('')
    if (!TIPOS.includes(file.type)) return setError('Solo PNG, JPG o WebP. SVG no se acepta.')
    if (file.size > MAX_ORIGINAL) return setError('El archivo pesa más de 8 MB.')
    setOcupado(true)
    try {
      const fd = new FormData()
      fd.set('archivo', await optimizar(file, ancho, alto))
      const r = await subirImagen(fd)
      if (r.url) alCambiar(r.url)
      else setError(r.error ?? 'No se pudo subir la imagen.')
    } catch (err) {
      setError(err instanceof Error && err.message.startsWith('No pude') ? err.message : 'No se pudo leer esa imagen.')
    } finally {
      setOcupado(false)
    }
  }

  const boton = 'cursor-pointer border border-[#121212] px-3 py-1.5 text-[12px] font-medium hover:bg-[#121212] hover:text-white'
  return (
    <div>
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#666]">{titulo}</span>
      <div className="mb-2 flex h-24 w-40 items-center justify-center overflow-hidden border border-[#DEDEDE] bg-[#FAFAFA] text-center text-[12px] text-[#666]">
        <Imagen src={url || null} alt={titulo} respaldo={<span className="px-2">{url ? 'No se pudo cargar' : vacio}</span>} />
      </div>
      <div className="flex gap-2">
        <label htmlFor={id} className={boton}>{ocupado ? 'Subiendo…' : url ? 'Reemplazar' : 'Subir imagen'}</label>
        <input
          id={id}
          type="file"
          accept={TIPOS.join(',')}
          disabled={ocupado}
          className="sr-only"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void elegir(f) }}
        />
        {url && <button type="button" className={boton} onClick={() => alCambiar('')}>Quitar</button>}
      </div>
      <p className="mt-1 text-[12px] text-[#666]">{ayuda}</p>
      {error && <p role="alert" className="mt-1 text-[13px] text-[#B00020]">{error}</p>}
    </div>
  )
}
