'use client'

import { useActionState, useState } from 'react'
import { uploadFile, pickFile } from '@/lib/upload-client'
import { saveFounderProfile, type SaveResult } from './_actions'

type Link = { label: string; url: string }
type Initial = { role: string; location: string; shortBio: string; bio: string; photo: string; email: string; links: Link[] }

const input = 'w-full border border-[#DEDEDE] bg-white px-3 py-2 text-[14px] focus:border-[#121212] focus:outline-none'
const label = 'mb-1 block text-[12px] font-bold uppercase tracking-[0.08em] text-[#5B6068]'

export default function FounderEditor({ name, path, initial, defaults }: { name: string; path: string; initial: Initial; defaults: Omit<Initial, 'photo' | 'email' | 'links'> }) {
  const [state, action, pending] = useActionState<SaveResult, FormData>(saveFounderProfile, {})
  const [v, setV] = useState({ role: initial.role, location: initial.location, shortBio: initial.shortBio, bio: initial.bio, email: initial.email })
  const [photo, setPhoto] = useState(initial.photo)
  const [links, setLinks] = useState<Link[]>(initial.links)
  const [busy, setBusy] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((p) => ({ ...p, [k]: e.target.value }))
  const initials = name.split(' ').map((w) => w[0]).join('')

  async function onPhoto() {
    setPhotoError('')
    const file = await pickFile('image/*')
    if (!file) return
    setBusy(true)
    try { setPhoto((await uploadFile(file, 'image')).url) }
    catch (err) { setPhotoError(err instanceof Error ? err.message : 'No se pudo subir la foto.') }
    finally { setBusy(false) }
  }

  const updateLink = (i: number, k: keyof Link, val: string) => setLinks((l) => l.map((x, j) => (j === i ? { ...x, [k]: val } : x)))

  return (
    <form action={action} className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <input type="hidden" name="photo_url" value={photo} />
      <input type="hidden" name="links" value={JSON.stringify(links)} />

      <div className="space-y-5">
        <div className="flex items-center gap-4">
          <div className="grid h-24 w-20 flex-none place-items-center overflow-hidden border border-[#DEDEDE] bg-[#E8E4DE]">
            {photo
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={photo} alt="" className="h-full w-full object-cover" />
              : <span className="font-serif text-[24px] font-bold text-[#121212]/70">{initials}</span>}
          </div>
          <div className="space-y-1.5">
            <button type="button" onClick={onPhoto} disabled={busy} className="border border-[#121212] px-3 py-1.5 text-[13px] font-semibold hover:bg-[#121212] hover:text-white disabled:opacity-50">
              {busy ? 'Subiendo…' : photo ? 'Cambiar foto' : 'Subir foto'}
            </button>
            {photo && <button type="button" onClick={() => setPhoto('')} className="ml-2 text-[13px] text-[#5B6068] underline">Quitar</button>}
            <p className="text-[12px] text-[#5B6068]">Vertical (3:4) se ve mejor. JPG, PNG o WebP.</p>
            {photoError && <p role="alert" className="text-[12px] text-[#B42318]">{photoError}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className={label} htmlFor="role">Cargo</label><input id="role" name="role" value={v.role} onChange={set('role')} maxLength={80} className={input} /></div>
          <div><label className={label} htmlFor="location">Ciudad y país</label><input id="location" name="location" value={v.location} onChange={set('location')} maxLength={80} className={input} /></div>
        </div>

        <div>
          <label className={label} htmlFor="bio">Biografía (página de autor y “Sobre”)</label>
          <textarea id="bio" name="bio" rows={7} value={v.bio} onChange={set('bio')} maxLength={1200} className={input} />
          <div className="mt-1 flex justify-between text-[12px] text-[#8A8F98]">
            <button type="button" className="underline" onClick={() => setV((p) => ({ ...p, bio: defaults.bio }))}>Restaurar texto original</button>
            <span>{v.bio.length}/1200</span>
          </div>
        </div>

        <div>
          <label className={label} htmlFor="short_bio">Bio corta (al pie de cada columna)</label>
          <textarea id="short_bio" name="short_bio" rows={3} value={v.shortBio} onChange={set('shortBio')} maxLength={300} className={input} />
          <div className="mt-1 flex justify-between text-[12px] text-[#8A8F98]">
            <button type="button" className="underline" onClick={() => setV((p) => ({ ...p, shortBio: defaults.shortBio }))}>Restaurar texto original</button>
            <span>{v.shortBio.length}/300</span>
          </div>
        </div>

        <div>
          <label className={label} htmlFor="email">Correo público (botón “Escríbeme”)</label>
          <input id="email" name="email" type="email" value={v.email} onChange={set('email')} placeholder="vacío = no se muestra el botón" className={input} />
        </div>

        <div>
          <span className={label}>Enlaces (LinkedIn, X, Instagram…)</span>
          <div className="space-y-2">
            {links.map((l, i) => (
              <div key={i} className="grid grid-cols-[110px_1fr_auto] gap-2">
                <input aria-label="Nombre del enlace" value={l.label} onChange={(e) => updateLink(i, 'label', e.target.value)} placeholder="LinkedIn" maxLength={30} className={input} />
                <input aria-label="URL" value={l.url} onChange={(e) => updateLink(i, 'url', e.target.value)} placeholder="https://…" className={input} />
                <button type="button" onClick={() => setLinks((x) => x.filter((_, j) => j !== i))} className="px-2 text-[13px] text-[#B42318]" aria-label="Quitar enlace">✕</button>
              </div>
            ))}
          </div>
          {links.length < 8 && (
            <button type="button" onClick={() => setLinks((x) => [...x, { label: '', url: '' }])} className="mt-2 text-[13px] font-semibold text-[#D43D00] hover:underline">+ Agregar enlace</button>
          )}
          <p className="mt-1 text-[12px] text-[#8A8F98]">Solo se guardan los que tengan nombre y empiecen con https://</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button disabled={pending || busy} className="bg-[#FF4F00] px-5 py-2.5 text-[14px] font-bold text-[#121212] hover:bg-[#D43D00] hover:text-white disabled:opacity-50">
            {pending ? 'Guardando…' : 'Guardar cambios'}
          </button>
          <a href={path} target="_blank" rel="noopener noreferrer" className="text-[13px] font-semibold underline">Ver mi página pública ↗</a>
          {state.error && <p role="alert" className="text-[13px] text-[#B42318]">{state.error}</p>}
          {state.ok && <p role="status" className="text-[13px] text-[#0E7A55]">Guardado. Puede tardar un momento en verse en el sitio.</p>}
        </div>
      </div>

      {/* Vista previa en vivo */}
      <aside className="border border-[#DEDEDE] bg-[#F6F4F1] p-5 lg:sticky lg:top-6">
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8A8F98]">Vista previa</p>
        <div className="flex gap-4">
          <div className="grid h-[120px] w-[96px] flex-none place-items-center overflow-hidden border border-[#DEDEDE] bg-[#E8E4DE]">
            {photo
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={photo} alt="" className="h-full w-full object-cover" />
              : <span className="font-serif text-[30px] font-bold text-[#121212]/70">{initials}</span>}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#D43D00]">{v.role || defaults.role} · {v.location || defaults.location}</p>
            <p className="mt-1 font-serif text-[24px] font-bold leading-tight">{name}</p>
          </div>
        </div>
        <p className="mt-4 font-serif text-[15px] leading-[1.6] whitespace-pre-line">{v.bio}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="bg-[#FF4F00] px-3 py-2 text-[12px] font-bold">Recibir sus columnas</span>
          {links.filter((l) => l.label && /^https?:\/\//i.test(l.url)).map((l, i) => <span key={i} className="border border-[#121212] px-3 py-2 text-[12px] font-semibold">{l.label}</span>)}
          {v.email && <span className="border border-[#121212] px-3 py-2 text-[12px] font-semibold">Escríbeme</span>}
        </div>
      </aside>
    </form>
  )
}
