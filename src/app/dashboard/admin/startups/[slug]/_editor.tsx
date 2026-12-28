'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition, type ReactNode } from 'react'
import Tarjeta from '@/components/startups-seguidas/tarjeta'
import estilos from '@/components/startups-seguidas/seccion.module.css'
import {
  botonDe, esHttps, esRutaInterna, FIGURAS, LIMITES, NOMBRES_COLOR, COLORES_POR_FIGURA,
  type Colores, type Figura, type Formulario,
} from '@/lib/startups-seguidas-shared'
import { guardarStartup } from '../_actions'
import CampoImagen from './_imagen'

const entrada = 'w-full border border-[#DEDEDE] bg-white px-3 py-2 text-[14px] focus:border-[#121212] focus:outline-none read-only:bg-[#F3F3F3]'
const etiqueta = 'mb-1 flex justify-between gap-3 text-[11px] font-bold uppercase tracking-[0.1em] text-[#666]'
const LISTA = '/dashboard/admin/startups'
const AVISO = 'Tienes cambios sin guardar. ¿Salir sin guardarlos?'

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 border border-[#DEDEDE] bg-white p-4">
      <legend className="px-1 font-serif text-[16px] font-bold text-[#121212]">{titulo}</legend>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">{children}</div>
    </fieldset>
  )
}

export default function Editor({ slug, inicial, historiaVigente, semillero }: {
  slug: string
  inicial: Formulario
  historiaVigente: boolean
  semillero: { ficha: string | null; logo: string | null; descripcion: string; delFundador: boolean } | null
}) {
  const router = useRouter()
  const [f, setF] = useState(inicial)
  const [mensaje, setMensaje] = useState<{ ok?: boolean; texto: string } | null>(null)
  const [guardando, iniciar] = useTransition()
  const [vista, setVista] = useState<'escritorio' | 'movil'>('escritorio')
  const sucio = JSON.stringify(f) !== JSON.stringify(inicial)

  const poner = <K extends keyof Formulario>(k: K, v: Formulario[K]) => { setMensaje(null); setF((x) => ({ ...x, [k]: v })) }

  // Aviso al salir con cambios: recarga o cierre, enlaces del panel y botón "atrás".
  useEffect(() => {
    if (!sucio) return
    const alCerrar = (e: BeforeUnloadEvent) => e.preventDefault()
    const alPulsar = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href]')
      if (!a || a.getAttribute('target') === '_blank' || window.confirm(AVISO)) return
      e.preventDefault()
      e.stopPropagation()
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const nav = (window as any).navigation
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const alNavegar = (e: any) => { if (e.navigationType === 'traverse' && e.cancelable && !window.confirm(AVISO)) e.preventDefault() }
    window.addEventListener('beforeunload', alCerrar)
    document.addEventListener('click', alPulsar, true)
    nav?.addEventListener('navigate', alNavegar)
    return () => {
      window.removeEventListener('beforeunload', alCerrar)
      document.removeEventListener('click', alPulsar, true)
      nav?.removeEventListener('navigate', alNavegar)
    }
  }, [sucio])

  // La historia guardada solo cuenta si sigue publicada; una nueva se comprueba al guardar.
  const historia = f.historiaPath && esRutaInterna(f.historiaPath) && (f.historiaPath !== inicial.historiaPath || historiaVigente) ? f.historiaPath : null
  const ficha = f.fichaPath && esRutaInterna(f.fichaPath) ? f.fichaPath : semillero?.ficha ?? null
  const sitio = f.sitioUrl && esHttps(f.sitioUrl) ? f.sitioUrl : null
  const boton = botonDe(historia, ficha, sitio)

  const item = {
    slug,
    nombre: f.nombre,
    pais: f.pais,
    sector: f.sector,
    descripcion: f.descripcion,
    dato: f.dato,
    logoUrl: f.logoUrl || semillero?.logo || null,
    previewUrl: f.previewUrl || null,
    sitioUrl: sitio,
    figura: f.figura,
    colores: f.colores,
    boton,
  }

  function texto(campo: keyof typeof LIMITES, titulo: string, opciones: { filas?: number; soloLectura?: boolean } = {}) {
    const { recomendado, max } = LIMITES[campo]
    const n = f[campo].length
    const props = {
      className: entrada, value: f[campo], maxLength: max, readOnly: opciones.soloLectura,
      onChange: (e: { target: { value: string } }) => poner(campo, e.target.value),
    }
    return (
      <label>
        <span className={etiqueta}>
          {titulo}
          <span className={n > recomendado ? 'text-[#B45309]' : ''}>{n}/{recomendado}{n > recomendado ? ` · la tarjeta crece (máx. ${max})` : ''}</span>
        </span>
        {opciones.filas ? <textarea rows={opciones.filas} {...props} /> : <input {...props} />}
      </label>
    )
  }

  const enlace = (campo: 'sitioUrl' | 'fichaPath' | 'historiaPath', titulo: string, ejemplo: string, soloLectura = false) => (
    <label>
      <span className={etiqueta}>{titulo}</span>
      <input className={entrada} value={f[campo]} placeholder={ejemplo} readOnly={soloLectura} onChange={(e) => poner(campo, e.target.value.trim())} />
    </label>
  )

  const compartido = semillero && !semillero.delFundador
  const delFundador = !!semillero?.delFundador

  function guardar() {
    iniciar(async () => {
      const r = await guardarStartup(slug, f)
      setMensaje(r.error ? { texto: r.error } : { ok: true, texto: 'Guardado. La portada ya está actualizada.' })
      if (r.ok) router.refresh()
    })
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-[#DEDEDE] bg-white px-4 py-3 sm:px-8">
        <Link href={LISTA} className="text-[13px] text-[#666] hover:text-[#121212]">← Lista</Link>
        <h1 className="flex-1 font-serif text-[20px] font-bold text-[#121212]">{inicial.nombre}</h1>
        {sucio && <span className="text-[12px] text-[#B45309]">Cambios sin guardar</span>}
        <button type="button" className="border border-[#121212] px-4 py-2 text-[13px] font-medium" onClick={() => { if (!sucio) return router.push(LISTA); if (window.confirm('¿Descartar los cambios?')) { setF(inicial); setMensaje(null) } }}>Cancelar</button>
        <button type="button" className="bg-[#121212] px-4 py-2 text-[13px] font-medium text-white disabled:opacity-40" disabled={!sucio || guardando} onClick={guardar}>{guardando ? 'Guardando…' : 'Guardar'}</button>
        {mensaje && <p role="alert" className={`w-full text-[13px] ${mensaje.ok ? 'text-[#1B6E3A]' : 'text-[#B00020]'}`}>{mensaje.texto}</p>}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 px-4 py-6 sm:px-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,500px)]">
        <div className="grid min-w-0 gap-5">
          <label className="flex items-center gap-2 border border-[#DEDEDE] bg-white p-3 text-[14px]">
            <input type="checkbox" checked={f.visible} onChange={(e) => poner('visible', e.target.checked)} /> Visible en la portada
          </label>

          <Grupo titulo="Identidad">
            {semillero && (
              <p className="text-[12px] text-[#666]">
                {compartido ? 'Está en el Semillero: el nombre, el país y el sitio web se guardan en los dos lugares.' : 'Su ficha la administra el fundador: nombre, país y sitio web vienen de allí.'}
              </p>
            )}
            {texto('nombre', 'Nombre', { soloLectura: delFundador })}
            <div className="grid gap-4 sm:grid-cols-2">
              {texto('pais', 'País', { soloLectura: delFundador })}
              {texto('sector', 'Categoría')}
            </div>
            <CampoImagen titulo="Logo" url={f.logoUrl} ancho={256} alto={256} alCambiar={(u) => poner('logoUrl', u)}
              vacio={semillero?.logo ? 'Usa el del Semillero' : 'Se muestra la inicial'} ayuda="PNG, JPG o WebP, hasta 8 MB. Se reduce a 256 px." />
          </Grupo>

          <Grupo titulo="Textos">
            {texto('descripcion', 'Descripción', { filas: 3 })}
            {semillero && <p className="-mt-2 text-[12px] text-[#666]">En el Semillero dice: “{semillero.descripcion}”</p>}
            {texto('dato', 'Frase o palabra clave de la etapa')}
          </Grupo>

          <Grupo titulo="Imagen">
            <CampoImagen titulo="Vista previa de su sitio" url={f.previewUrl} ancho={1440} alto={1800} alCambiar={(u) => poner('previewUrl', u)}
              vacio="Fondo liso con el logo" ayuda="Ideal 1440 × 900. PNG, JPG o WebP, hasta 8 MB." />
          </Grupo>

          <Grupo titulo="Enlaces">
            {enlace('sitioUrl', 'Sitio web', 'https://', delFundador)}
            {enlace('fichaPath', 'Ficha', semillero?.ficha ?? '/radar/semillero/nombre')}
            {semillero?.ficha && !f.fichaPath && <p className="-mt-2 text-[12px] text-[#666]">Si lo dejas vacío usa {semillero.ficha}</p>}
            {enlace('historiaPath', 'Historia', '/autor/titulo-de-la-columna')}
            <p className="border-l-4 border-[#FF4F00] bg-[#FAFAFA] px-3 py-2 text-[13px]">
              Botón resultante: <b>{boton ? `“${boton.texto}”` : 'ninguno'}</b>
              {boton && <span className="text-[#666]"> → {boton.href}</span>}
            </p>
          </Grupo>

          <Grupo titulo="Nebulosa">
            <label>
              <span className={etiqueta}>Figura</span>
              <select className={entrada} value={f.figura} onChange={(e) => poner('figura', e.target.value as Figura)}>
                {FIGURAS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(Object.keys(NOMBRES_COLOR) as (keyof Colores)[]).map((k) => (
                <label key={k} className="text-[12px] text-[#555]">
                  <span className="mb-1 block">{NOMBRES_COLOR[k]}</span>
                  <input type="color" className="h-9 w-full cursor-pointer border border-[#DEDEDE] bg-white" value={f.colores[k]} onChange={(e) => poner('colores', { ...f.colores, [k]: e.target.value.toUpperCase() })} />
                </label>
              ))}
            </div>
            <button type="button" className="justify-self-start text-[12px] underline" onClick={() => poner('colores', COLORES_POR_FIGURA[f.figura])}>Usar los colores originales de esta figura</button>
          </Grupo>
        </div>

        <aside aria-label="Vista previa" className="min-w-0 xl:sticky xl:top-20">
          <div className="mb-2 flex items-center gap-2">
            <span className="flex-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#666]">Vista previa</span>
            {(['escritorio', 'movil'] as const).map((v) => (
              <button key={v} type="button" aria-pressed={vista === v} onClick={() => setVista(v)} className={`border border-[#121212] px-3 py-1 text-[12px] ${vista === v ? 'bg-[#121212] text-white' : ''}`}>
                {v === 'escritorio' ? 'Escritorio' : 'Móvil'}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto bg-[#0B0A0A] py-4">
            {/* 500 px en escritorio y 342 px en un teléfono de 390, igual que en la portada. */}
            <div className={`${estilos.ambito} mx-auto`} style={{ width: vista === 'escritorio' ? 500 : 342 }} inert>
              <Tarjeta key={`${item.previewUrl}|${item.logoUrl}`} item={item} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
