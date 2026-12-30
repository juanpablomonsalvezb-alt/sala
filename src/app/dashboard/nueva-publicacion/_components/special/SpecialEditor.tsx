'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  BLOCK_LABELS, EMPTY_BLOCK, TEMPLATES, contentImages,
  type Block, type BlockType, type ImageRef, type SpecialContent,
} from '@/lib/special/content'
import { registerAsset, updateAsset, type Asset } from '../../_asset-actions'
import RichField from './RichField'

export type ProtagonistOption = { id: string; nombre: string; historiaPath: string | null }

const input = 'w-full border border-[#DEDEDE] bg-white px-3 py-2 text-[14px] outline-none focus:border-[#121212]'
const label = 'mb-1 block text-[11px] font-bold uppercase tracking-[0.1em] text-[#666]'
const small = 'border border-[#DEDEDE] bg-white px-2.5 py-1 text-[12px] disabled:opacity-30'

type Data = Record<string, unknown>
// Campos de cada bloque: [clave, etiqueta, tipo, opciones]
type Field = [string, string, 'text' | 'area' | 'rich' | 'select' | 'check' | 'image' | 'number' | 'target' | 'date' | 'help', [string, string][]?]

const THEME: Field = ['theme', 'Fondo', 'select', [['dark', 'Oscuro'], ['light', 'Claro']]]
const VARIANT: Field = ['variant', 'Presentación', 'select', [['lineas', 'Sobre el fondo de la página'], ['panel', 'Panel destacado']]]
const RATIOS: [string, string][] = [['896/1200', 'Vertical (3:4)'], ['1649/2048', 'Vertical (4:5)'], ['1/1', 'Cuadrada'], ['4/3', 'Horizontal (4:3)'], ['16/9', 'Panorámica (16:9)']]
const COMPARISON: Field[] = [
  ['before', 'Imagen de referencia', 'image'], ['after', 'Imagen resultante', 'image'],
  ['beforeLabel', 'Etiqueta de la referencia', 'text'], ['afterLabel', 'Etiqueta del resultado', 'text'],
  ['ratio', 'Proporción', 'select', RATIOS], ['initial', 'Posición inicial (0 a 100)', 'number'],
  ['caption', 'Pie de imagen', 'text'],
]
const CTA: Field[] = [['ctaText', 'Texto del enlace interno', 'text'], ['ctaTarget', 'Lleva a', 'target']]

const FIELDS: Record<BlockType, Field[]> = {
  hero: [['kicker', 'Identificador editorial', 'text'], ['intro', 'Texto introductorio', 'area'], ['attribution', 'Atribución de la entrevista (una línea por renglón)', 'area'], THEME, ...COMPARISON, ['captionRight', 'Texto a la derecha del pie', 'text'], ...CTA],
  text: [['kicker', 'Antetítulo', 'text'], ['heading', 'Encabezado', 'text'], ['body', 'Texto', 'rich'], ['dropCap', 'Letra capitular en el primer párrafo', 'check'], ['highlight', 'Línea naranja sobre la sección', 'check']],
  quote: [['kind', 'Tipo', 'select', [['cita', 'Declaración textual verificada'], ['destacada', 'Declaración textual destacada (grande)'], ['reflexion', 'Reflexión de Nebbuler']]], ['text', 'Cita o reflexión', 'area'], ['name', 'Nombre de la fuente', 'text'], ['role', 'Cargo', 'text'], ['attribution', 'Atribución', 'text']],
  stats: [VARIANT, ['kicker', 'Antetítulo (solo panel)', 'text'], ['note', 'Nota y fuente al pie (solo panel)', 'area']],
  comparison: [['layout', 'Presentación', 'select', [['solo', 'Solo el comparador'], ['texto', 'Acompañado de texto']]], ['kicker', 'Antetítulo', 'text'], ['heading', 'Encabezado', 'text'], ['body', 'Texto', 'rich'], ...COMPARISON, ...CTA],
  gallery: [['kicker', 'Antetítulo', 'text'], ['heading', 'Encabezado', 'text'], ['body', 'Texto', 'area'], ['credit', 'Crédito bajo las imágenes', 'text'], THEME],
  table: [['heading', 'Título', 'text'], ['columns', 'Encabezados (separados por |)', 'text'], ['rows', 'Filas (una por línea, celdas separadas por |)', 'area'], ['source', 'Fuente', 'text'], ['date', 'Fecha de consulta', 'date']],
  timeline: [VARIANT, ['kicker', 'Antetítulo (solo panel)', 'text'], ['heading', 'Título', 'text']],
  chart: [['kicker', 'Antetítulo', 'text'], ['heading', 'Título', 'text'], ['unit', 'Unidad', 'text'], ['max', 'Tope de la escala', 'number'], ['note', 'Aclaración y fuentes', 'area']],
  note: [['help', 'Se ve en el borrador y en la vista previa privada. Nunca se publica, y la columna no se puede publicar mientras exista: cuando lo resuelvas, elimina este bloque.', 'help'], ['heading', 'Título del pendiente', 'text'], ['body', 'Qué falta confirmar', 'area']],
}
const ITEMS: Partial<Record<BlockType, { name: string; empty: () => Data; fields: Field[] }>> = {
  stats: { name: 'cifra', empty: () => ({ value: '', unit: '', description: '', source: '', date: '' }), fields: [['value', 'Valor', 'text'], ['unit', 'Unidad', 'text'], ['description', 'Descripción', 'text'], ['source', 'Fuente', 'text'], ['date', 'Fecha de referencia', 'date']] },
  gallery: { name: 'perspectiva', empty: () => ({ label: '', image: { assetId: '', alt: '' }, caption: '' }), fields: [['label', 'Nombre del botón', 'text'], ['image', 'Imagen', 'image'], ['caption', 'Pie (vacío usa el crédito)', 'text']] },
  timeline: { name: 'hito', empty: () => ({ date: '', title: '', description: '', source: '', status: 'realizado' }), fields: [['date', 'Fecha', 'text'], ['title', 'Hito', 'text'], ['description', 'Descripción', 'area'], ['source', 'Fuente', 'text'], ['status', 'Estado', 'select', [['realizado', 'Realizado'], ['proyectado', 'Proyectado']]]] },
  chart: { name: 'barra', empty: () => ({ label: '', value: 0, highlight: false }), fields: [['label', 'Nombre', 'text'], ['value', 'Valor', 'number'], ['highlight', 'Destacar en naranja', 'check']] },
}

const move = <T,>(list: T[], i: number, d: -1 | 1) => {
  const next = [...list]
  ;[next[i], next[i + d]] = [next[i + d], next[i]]
  return next
}
const newId = (type: string) => `${type}-${crypto.randomUUID().slice(0, 8)}`

export default function SpecialEditor({ postId, content, onChange, assets, onAssets, slug, onSlug, locked, startups, startupId, onStartup, replaceHistoria, onReplace }: {
  postId: string | null
  content: SpecialContent
  onChange: (c: SpecialContent) => void
  assets: Asset[]
  onAssets: (a: Asset[]) => void
  slug: string
  onSlug: (v: string) => void
  locked: boolean // publicada: el slug ya no cambia
  startups: ProtagonistOption[]
  startupId: string
  onStartup: (v: string) => void
  replaceHistoria: boolean
  onReplace: (v: boolean) => void
}) {
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState<BlockType>('text')
  const protagonist = startups.find((s) => s.id === startupId)
  const franja = content.settings.franja
  const setFranja = (patch: Partial<typeof franja>) =>
    onChange({ ...content, settings: { ...content.settings, franja: { ...franja, ...patch } } })
  const setBlocks = (blocks: Block[]) => onChange({ ...content, blocks })
  const setData = (id: string, data: Data) => setBlocks(content.blocks.map((b) => (b.id === id ? ({ ...b, data } as Block) : b)))

  function field([key, text, type, options]: Field, data: Data, set: (d: Data) => void, idBase: string) {
    const id = `${idBase}-${key}`
    const put = (v: unknown) => set({ ...data, [key]: v })
    if (type === 'image') return <ImagePicker key={key} title={text} postId={postId} value={data[key] as ImageRef} onChange={put} assets={assets} onAssets={onAssets} />
    if (type === 'rich') return <RichField key={id} label={text} value={data[key] as string} onChange={put} />
    if (type === 'help') return <p key={key} className="border-l-4 border-[#FF4F00] bg-white p-3 text-[13px]">{text}</p>
    if (type === 'check') return (
      <label key={key} className="flex items-center gap-2 text-[14px]"><input type="checkbox" checked={!!data[key]} onChange={(e) => put(e.target.checked)} /> {text}</label>
    )
    return (
      <label key={key} htmlFor={id}>
        <span className={label}>{text}</span>
        {type === 'area' ? <textarea id={id} rows={3} className={input} value={data[key] as string} onChange={(e) => put(e.target.value)} />
          : type === 'select' || type === 'target' ? (
            <select id={id} className={input} value={data[key] as string} onChange={(e) => put(e.target.value)}>
              {type === 'target'
                ? [<option key="" value="">Ninguno</option>, ...content.blocks.map((b, i) => <option key={b.id} value={b.id}>Bloque {i + 1}: {BLOCK_LABELS[b.type]}</option>)]
                : options!.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          ) : <input id={id} className={input} type={type === 'number' || type === 'date' ? type : 'text'} value={data[key] as string} onChange={(e) => put(type === 'number' ? Number(e.target.value) : e.target.value)} />}
      </label>
    )
  }

  return (
    <section aria-label="Contenido especial" className="border-b border-[#DEDEDE] py-6" style={{ fontFamily: 'var(--font-sans, sans-serif)' }}>
      <h2 className="mb-4 text-[18px] font-bold text-[#121212]">✦ Contenido especial</h2>
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <label><span className={label}>Plantilla</span>
          <select className={input} value={content.template} onChange={() => {}}>{TEMPLATES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select>
        </label>
        <label><span className={label}>Slug (dirección)</span>
          <input className={input} value={slug} readOnly={locked} onChange={(e) => onSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} placeholder="se genera desde el título" />
        </label>
        <label><span className={label}>Texto de navegación</span>
          <input className={input} value={content.settings.navText} onChange={(e) => onChange({ ...content, settings: { ...content.settings, navText: e.target.value } })} />
        </label>
        <label><span className={label}>Startup protagonista</span>
          <select className={input} value={startupId} onChange={(e) => { onStartup(e.target.value); onReplace(false) }}>
            <option value="">Ninguna</option>
            {startups.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2"><span className={label}>Cierre al final del reportaje (cita aquí las entrevistas: las fuentes con enlace se listan solas)</span>
          <textarea rows={2} className={input} value={content.settings.closing} onChange={(e) => onChange({ ...content, settings: { ...content.settings, closing: e.target.value } })} />
        </label>
      </div>
      <fieldset className="mb-5 grid gap-3 border border-[#DEDEDE] p-3 sm:grid-cols-2">
        <legend className={`${label} px-1`}>Imagen de la franja de portada</legend>
        <label><span className={label}>Qué mostrar</span>
          <select className={input} value={franja.modo} onChange={(e) => setFranja({ modo: e.target.value as typeof franja.modo })}>
            <option value="comparacion">Comparación de la cabecera editorial</option>
            <option value="imagen">Una sola imagen</option>
          </select>
        </label>
        <label><span className={label}>Encuadre vertical (0 arriba, 100 abajo)</span>
          <input className={input} type="number" min={0} max={100} value={franja.foco} onChange={(e) => setFranja({ foco: Number(e.target.value) })} />
        </label>
        {franja.modo === 'imagen' && (
          <div className="sm:col-span-2">
            <ImagePicker title="Imagen de la franja" postId={postId} value={franja.image} onChange={(image) => setFranja({ image })} assets={assets} onAssets={onAssets} />
          </div>
        )}
      </fieldset>
      {protagonist?.historiaPath && !protagonist.historiaPath.endsWith(`/${slug}`) && (
        <label className="mb-5 flex items-start gap-2 border-l-4 border-[#FF4F00] bg-[#FAFAFA] p-3 text-[13px]">
          <input type="checkbox" checked={replaceHistoria} onChange={(e) => onReplace(e.target.checked)} />
          <span>La tarjeta de {protagonist.nombre} ya enlaza a <b>{protagonist.historiaPath}</b>. Al publicar, reemplazarla por este reportaje.</span>
        </label>
      )}

      {!postId && <p className="mb-4 bg-[#FAFAFA] p-3 text-[13px]">Guarda el borrador para poder subir imágenes.</p>}

      <ol className="space-y-2">
        {content.blocks.map((b, i) => {
          const data = b.data as unknown as Data
          const items = ITEMS[b.type]
          const list = (data.items ?? []) as Data[]
          const isOpen = open === b.id
          const summary = String(data.heading || data.kicker || data.intro || data.text || data.caption || String(data.body ?? '').replace(/<[^>]+>/g, ' ')).slice(0, 60)
          return (
            <li key={b.id} className={b.type === 'note' ? 'border-2 border-[#FF4F00]' : 'border border-[#DEDEDE]'} data-block={b.type}>
              <div className="flex flex-wrap items-center gap-2 p-2">
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : b.id)} className="min-w-0 flex-1 truncate text-left text-[13px]">
                  <b>{i + 1}. {BLOCK_LABELS[b.type]}</b> <span className="text-[#666]">{summary}</span>
                </button>
                <button type="button" className={small} aria-label={`Subir bloque ${i + 1}`} disabled={i === 0} onClick={() => setBlocks(move(content.blocks, i, -1))}>↑</button>
                <button type="button" className={small} aria-label={`Bajar bloque ${i + 1}`} disabled={i === content.blocks.length - 1} onClick={() => setBlocks(move(content.blocks, i, 1))}>↓</button>
                <button type="button" className={`${small} text-[#B00020]`} onClick={() => { if (window.confirm(`¿Eliminar el bloque ${i + 1} (${BLOCK_LABELS[b.type]})?`)) setBlocks(content.blocks.filter((x) => x.id !== b.id)) }}>Eliminar</button>
              </div>
              {isOpen && (
                <div className="grid gap-3 border-t border-[#DEDEDE] bg-[#FAFAFA] p-3">
                  {FIELDS[b.type].map((f) => field(f, data, (d) => setData(b.id, d), b.id))}
                  {items && (
                    <>
                      {list.map((it, j) => (
                        <fieldset key={j} className="grid gap-3 border border-[#DEDEDE] bg-white p-3">
                          <legend className="px-1 text-[12px] font-bold">{items.name} {j + 1}</legend>
                          {items.fields.map((f) => field(f, it, (d) => setData(b.id, { ...data, items: list.map((x, k) => (k === j ? d : x)) }), `${b.id}-${j}`))}
                          <div className="flex gap-2">
                            <button type="button" className={small} disabled={j === 0} onClick={() => setData(b.id, { ...data, items: move(list, j, -1) })}>↑</button>
                            <button type="button" className={small} disabled={j === list.length - 1} onClick={() => setData(b.id, { ...data, items: move(list, j, 1) })}>↓</button>
                            <button type="button" className={`${small} text-[#B00020]`} onClick={() => setData(b.id, { ...data, items: list.filter((_, k) => k !== j) })}>Quitar {items.name}</button>
                          </div>
                        </fieldset>
                      ))}
                      <button type="button" className={`${small} justify-self-start`} onClick={() => setData(b.id, { ...data, items: [...list, items.empty()] })}>+ Agregar {items.name}</button>
                    </>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ol>

      <div className="mt-3 flex gap-2">
        <select aria-label="Tipo de bloque" className={`${input} max-w-[260px]`} value={adding} onChange={(e) => setAdding(e.target.value as BlockType)}>
          {(Object.keys(BLOCK_LABELS) as BlockType[]).map((t) => <option key={t} value={t}>{BLOCK_LABELS[t]}</option>)}
        </select>
        <button type="button" className="border border-[#121212] px-3 text-[13px] font-medium" onClick={() => {
          const block = { id: newId(adding), type: adding, data: EMPTY_BLOCK[adding]() } as Block
          setBlocks([...content.blocks, block])
          setOpen(block.id)
        }}>+ Añadir bloque</button>
      </div>

      {assets.length > 0 && postId && <AssetPanel postId={postId} assets={assets} onAssets={onAssets} content={content} />}
    </section>
  )
}

function ImagePicker({ title, postId, value, onChange, assets, onAssets }: {
  title: string; postId: string | null; value: ImageRef; onChange: (v: ImageRef) => void; assets: Asset[]; onAssets: (a: Asset[]) => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function upload(file: File) {
    if (!postId) return
    setError('')
    const ext = ({ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' } as Record<string, string>)[file.type]
    if (!ext) return setError('Solo PNG, JPG o WebP.')
    if (file.size > 8 * 1024 * 1024) return setError('El archivo pesa más de 8 MB.')
    setBusy(true)
    try {
      // Se sube tal cual, sin recomprimir: el material original no se altera.
      const path = `${postId}/${crypto.randomUUID()}.${ext}`
      const up = await createClient().storage.from('especiales').upload(path, file, { contentType: file.type })
      if (up.error) return setError('No se pudo subir la imagen.')
      const r = await registerAsset(postId, path)
      if (!r.asset) return setError(r.error ?? 'No se pudo registrar la imagen.')
      if (!assets.some((a) => a.id === r.asset!.id)) onAssets([...assets, r.asset])
      onChange({ ...value, assetId: r.asset.id })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="border border-[#DEDEDE] bg-white p-3">
      <span className={label}>{title}</span>
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex h-20 w-28 items-center justify-center overflow-hidden border border-[#DEDEDE] bg-[#FAFAFA] text-[11px] text-[#666]">
          {value.assetId ? <img src={`/especiales/media/${value.assetId}`} alt="" className="h-full w-full object-cover" /> : 'Sin imagen'}
        </div>
        <div className="grid min-w-[200px] flex-1 gap-2">
          <div className="flex flex-wrap gap-2">
            <label className={`${small} cursor-pointer ${postId ? '' : 'opacity-40'}`}>
              {busy ? 'Subiendo…' : value.assetId ? 'Reemplazar' : 'Subir imagen'}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={!postId || busy}
                onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void upload(f) }} />
            </label>
            {value.assetId && <button type="button" className={small} onClick={() => onChange({ ...value, assetId: '' })}>Quitar</button>}
            {assets.length > 0 && (
              <select aria-label={`${title}: usar una ya subida`} className="border border-[#DEDEDE] px-2 text-[12px]" value={value.assetId} onChange={(e) => onChange({ ...value, assetId: e.target.value })}>
                <option value="">Elegir ya subida…</option>
                {assets.map((a, i) => <option key={a.id} value={a.id}>Imagen {i + 1} ({a.width}×{a.height})</option>)}
              </select>
            )}
          </div>
          <input className={input} aria-label={`${title}: texto alternativo`} placeholder="Texto alternativo" value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} />
          {error && <p role="alert" className="text-[12px] text-[#B00020]">{error}</p>}
        </div>
      </div>
    </div>
  )
}

function AssetPanel({ postId, assets, onAssets, content }: { postId: string; assets: Asset[]; onAssets: (a: Asset[]) => void; content: SpecialContent }) {
  const used = new Set(contentImages(content).map((x) => x.ref.assetId))
  return (
    <div id="field-assets" className="mt-6">
      <h3 className="mb-2 text-[14px] font-bold">Créditos y permisos de las imágenes</h3>
      <p className="mb-3 text-[12px] text-[#666]">La referencia de autorización es interna: nunca se muestra fuera del administrador. Cada imagen se guarda con su botón.</p>
      <ul className="space-y-2">
        {assets.map((a, i) => <AssetRow key={a.id} n={i + 1} asset={a} unused={!used.has(a.id)} postId={postId} onSaved={(x) => onAssets(assets.map((y) => (y.id === x.id ? x : y)))} />)}
      </ul>
    </div>
  )
}

function AssetRow({ n, asset, unused, postId, onSaved }: { n: number; asset: Asset; unused: boolean; postId: string; onSaved: (a: Asset) => void }) {
  const [credit, setCredit] = useState(asset.credit)
  const [provenance, setProvenance] = useState(asset.provenance)
  const [permission, setPermission] = useState(asset.permission)
  const [permissionRef, setRef] = useState(asset.permission_ref ?? '')
  const [msg, setMsg] = useState('')
  return (
    <li className="grid gap-2 border border-[#DEDEDE] p-3 sm:grid-cols-[96px_1fr]" data-asset>
      <div>
        <img src={`/especiales/media/${asset.id}`} alt="" className="h-20 w-24 object-cover" />
        <span className="text-[11px] text-[#666]">Imagen {n}{unused ? ' · sin usar' : ''}</span>
      </div>
      <div className="grid gap-2">
        <input className={input} aria-label={`Imagen ${n}: crédito visible`} placeholder="Crédito" value={credit} onChange={(e) => setCredit(e.target.value)} />
        <input className={input} aria-label={`Imagen ${n}: procedencia`} placeholder="Fuente o procedencia" value={provenance} onChange={(e) => setProvenance(e.target.value)} />
        <select className={input} aria-label={`Imagen ${n}: permiso`} value={permission} onChange={(e) => setPermission(e.target.value as Asset['permission'])}>
          <option value="pendiente">Pendiente de revisión</option>
          <option value="autorizada">Autorizada</option>
          <option value="restringida">Uso restringido</option>
        </select>
        <input className={input} aria-label={`Imagen ${n}: referencia de autorización`} placeholder="Dónde consta la autorización (interno)" value={permissionRef} onChange={(e) => setRef(e.target.value)} />
        <div className="flex items-center gap-3">
          <button type="button" className={small} onClick={async () => {
            const r = await updateAsset(postId, asset.id, { credit, provenance, permission, permissionRef })
            setMsg(r.error ?? 'Guardado')
            if (r.asset) onSaved(r.asset)
          }}>Guardar datos de la imagen</button>
          {msg && <span role="status" className="text-[12px]">{msg}</span>}
        </div>
      </div>
    </li>
  )
}
