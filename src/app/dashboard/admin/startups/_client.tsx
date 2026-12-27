'use client'

import { startTransition, useActionState, useState } from 'react'
import { uploadFile, pickFile } from '@/lib/upload-client'
import { guardarStartup, type SaveResult } from './_actions'

export type Fila = {
  slug: string
  nombre: string
  orden: number
  visible: boolean
  logo_url: string | null
  preview_url: string | null
  sitio_url: string | null
  historia_path: string | null
}

const input = 'w-full border border-[#DEDEDE] bg-white px-3 py-2 text-[14px] focus:border-[#121212] focus:outline-none'
const label = 'mb-1 block text-[12px] font-bold uppercase tracking-[0.08em] text-[#5B6068]'
const boton = 'border border-[#121212] px-3 py-1.5 text-[13px] font-semibold disabled:opacity-50'

function Imagen({ name, titulo, inicial, vacio }: { name: string; titulo: string; inicial: string | null; vacio: string }) {
  const [url, setUrl] = useState(inicial ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function subir() {
    setError('')
    const file = await pickFile('image/jpeg,image/png,image/webp,image/avif')
    if (!file) return
    setBusy(true)
    try { setUrl((await uploadFile(file, 'image')).url) }
    catch (err) { setError(err instanceof Error ? err.message : 'No se pudo subir la imagen.') }
    finally { setBusy(false) }
  }

  return (
    <div>
      <span className={label}>{titulo}</span>
      <input type="hidden" name={name} value={url} />
      {url
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={url} alt="" className="mb-2 h-24 border border-[#DEDEDE] object-contain" />
        : <p className="mb-2 text-[13px] text-[#5B6068]">{vacio}</p>}
      <div className="flex gap-2">
        <button type="button" className={boton} disabled={busy} onClick={subir}>{busy ? 'Subiendo…' : 'Subir imagen'}</button>
        {url && <button type="button" className={boton} onClick={() => setUrl('')}>Quitar</button>}
      </div>
      {error && <p className="mt-1 text-[13px] text-[#B00020]">{error}</p>}
    </div>
  )
}

export default function StartupEditor({ fila }: { fila: Fila }) {
  const [state, action, pending] = useActionState<SaveResult, FormData>(guardarStartup, {})
  return (
    <form
      action={action}
      // Sin reinicio automático: al guardar se conservan los valores escritos.
      onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)) }}
      className="mb-6 grid gap-4 border border-[#DEDEDE] bg-white p-4 sm:grid-cols-2"
    >
      <h2 className="font-serif text-[20px] font-bold sm:col-span-2">{fila.nombre}</h2>
      <input type="hidden" name="slug" value={fila.slug} />
      <Imagen name="preview_url" titulo="Vista previa (1440 × 900)" inicial={fila.preview_url} vacio="Sin imagen: se muestra un fondo liso." />
      <Imagen name="logo_url" titulo="Logo" inicial={fila.logo_url} vacio="Sin logo propio: se usa el del Semillero o la inicial." />
      <label><span className={label}>Sitio web</span><input name="sitio_url" defaultValue={fila.sitio_url ?? ''} className={input} /></label>
      <label><span className={label}>Ruta de la historia</span><input name="historia_path" defaultValue={fila.historia_path ?? ''} placeholder="/autor/titulo" className={input} /></label>
      <label><span className={label}>Orden</span><input name="orden" type="number" defaultValue={fila.orden} className={input} /></label>
      <label className="flex items-center gap-2 self-end py-2 text-[14px]"><input type="checkbox" name="visible" defaultChecked={fila.visible} /> Visible en la portada</label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" className={boton} disabled={pending}>{pending ? 'Guardando…' : 'Guardar'}</button>
        {state.ok && <span className="text-[13px] text-[#1B6E3A]">Guardado.</span>}
        {state.error && <span className="text-[13px] text-[#B00020]">{state.error}</span>}
      </div>
    </form>
  )
}
