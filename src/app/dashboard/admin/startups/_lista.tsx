'use client'

import Link from 'next/link'
import { useActionState, useState, useTransition } from 'react'
import { Imagen } from '@/components/startups-seguidas/tarjeta'
import { cambiarVisibilidad, crearStartup, moverStartup, type Resultado } from './_actions'

type Item = { slug: string; nombre: string; categoria: string; visible: boolean; logoUrl: string | null; editado: string }

const boton = 'border border-[#121212] px-3 py-1.5 text-[12px] font-medium hover:bg-[#121212] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#121212]'

export default function Lista({ items }: { items: Item[] }) {
  const [error, setError] = useState('')
  const [ocupado, iniciar] = useTransition()
  const [nuevo, crear, creando] = useActionState<Resultado, FormData>(crearStartup, {})
  const hacer = (accion: () => Promise<Resultado>) => iniciar(async () => setError((await accion()).error ?? ''))

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="border-b border-[#DEDEDE] bg-white px-4 py-5 sm:px-8">
        <h1 className="font-serif text-[22px] font-bold text-[#121212]">Startups que seguimos</h1>
        <p className="text-[13px] text-[#666]">La sección de la portada, en este orden. Las ocultas no se ven.</p>
      </div>
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8">
        {error && <p role="alert" className="mb-3 border border-[#B00020] bg-white px-3 py-2 text-[13px] text-[#B00020]">{error}</p>}
        <ul className="border border-[#DEDEDE] bg-white">
          {items.map((it, i) => (
            <li key={it.slug} className="flex flex-wrap items-center gap-3 border-b border-[#DEDEDE] p-3 last:border-b-0">
              <div className="flex flex-col">
                <button type="button" aria-label={`Subir ${it.nombre}`} className="px-1 text-[12px] disabled:opacity-25" disabled={ocupado || i === 0} onClick={() => hacer(() => moverStartup(it.slug, -1))}>▲</button>
                <button type="button" aria-label={`Bajar ${it.nombre}`} className="px-1 text-[12px] disabled:opacity-25" disabled={ocupado || i === items.length - 1} onClick={() => hacer(() => moverStartup(it.slug, 1))}>▼</button>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden border border-[#DEDEDE] bg-white text-[18px] font-bold">
                <Imagen src={it.logoUrl} alt="" width={40} height={40} respaldo={<span>{it.nombre.charAt(0).toUpperCase()}</span>} />
              </div>
              <div className="min-w-[140px] flex-1">
                <div className="text-[15px] font-bold text-[#121212]">{it.nombre}</div>
                <div className="text-[12px] text-[#666]">{it.categoria || 'Sin categoría'} · editada {it.editado}</div>
              </div>
              <span className={`px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${it.visible ? 'bg-[#E7F4EC] text-[#1B6E3A]' : 'bg-[#EEE] text-[#555]'}`}>{it.visible ? 'Visible' : 'Oculta'}</span>
              <button type="button" className={boton} disabled={ocupado} onClick={() => hacer(() => cambiarVisibilidad(it.slug, !it.visible))}>{it.visible ? 'Ocultar' : 'Mostrar'}</button>
              <Link href={`/dashboard/admin/startups/${it.slug}`} className={boton}>Editar</Link>
            </li>
          ))}
        </ul>

        <form action={crear} className="mt-6 flex flex-wrap items-end gap-3 border border-[#DEDEDE] bg-white p-4">
          <label className="min-w-[200px] flex-1">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#666]">Agregar startup</span>
            <input name="nombre" required maxLength={80} placeholder="Nombre" className="w-full border border-[#DEDEDE] px-3 py-2 text-[14px] focus:border-[#121212] focus:outline-none" />
          </label>
          <button type="submit" disabled={creando} className="bg-[#121212] px-4 py-2 text-[13px] font-medium text-white disabled:opacity-50">{creando ? 'Creando…' : 'Agregar (queda oculta)'}</button>
          {nuevo.error && <p role="alert" className="w-full text-[13px] text-[#B00020]">{nuevo.error}</p>}
        </form>
      </div>
    </div>
  )
}
