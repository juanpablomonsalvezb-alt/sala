'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  COUNTRIES, EMPTY_DEAL, MAX_DESCRIPTION, SECTORS, STAGES,
  dealWarnings, formatUsd, parsePaste, parseUsd,
  type ExistingDeal, type ParsedPaste, type RadarDealInput,
} from '@/lib/radar-shared'

const caption: CSSProperties = { fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#767676' }
const control: CSSProperties = { fontSize: '13px', border: '1px solid #DEDEDE', padding: '8px 10px', background: '#fff', width: '100%', fontFamily: 'inherit' }
const heading: CSSProperties = { fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#666', margin: '20px 0 12px' }
const grid: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '12px', marginBottom: '12px' }
const button: CSSProperties = { fontSize: '13px', fontWeight: 600, padding: '8px 20px', cursor: 'pointer', border: '1px solid #121212' }

type StringField = { [K in keyof RadarDealInput]: RadarDealInput[K] extends string ? K : never }[keyof RadarDealInput]

export default function DealForm({
  form, setForm, editingId, others, logoInput, openLogo, uploadingLogo, isPending, error, notice, onSave, onCancel, onPaste,
}: {
  form: RadarDealInput
  setForm: (f: RadarDealInput) => void
  editingId: string | null
  others: ExistingDeal[]
  logoInput: ReactNode
  openLogo: () => void
  uploadingLogo: boolean
  isPending: boolean
  error: string
  notice: string
  onSave: () => void
  onCancel: () => void
  onPaste: () => void
}) {
  const [pasted, setPasted] = useState('')
  const [issues, setIssues] = useState<ParsedPaste['issues']>([])

  const set = (patch: Partial<RadarDealInput>) => setForm({ ...form, ...patch })
  const flagged = new Set(issues.map((i) => i.field).filter((f) => f && !form[f]))
  const today = new Date().toLocaleDateString('en-CA')
  const started = !!(form.startupName || form.announcedOn)
  const warnings = started ? dealWarnings(form, others, editingId, today) : []

  // Llena el formulario y nada más: guardar es siempre un paso aparte.
  function paste(text: string) {
    setPasted(text)
    if (!text.trim()) {
      setIssues([])
      return
    }
    const result = parsePaste(text)
    setIssues(result.issues)
    // Al editar, un campo vacío del texto no borra lo que la ronda ya tiene.
    setForm({ ...(editingId ? form : EMPTY_DEAL), ...result.values })
    onPaste()
  }

  function field(name: StringField, label: string, opts: { type?: string; placeholder?: string; rows?: number } = {}) {
    const style = flagged.has(name) ? { ...control, borderColor: '#FF4F00', borderWidth: 2 } : control
    return (
      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <span style={caption}>{label}</span>
        {opts.rows ? (
          <textarea name={name} rows={opts.rows} value={form[name]} onChange={(e) => set({ [name]: e.target.value })} style={{ ...style, resize: 'vertical' }} />
        ) : (
          <input name={name} type={opts.type ?? 'text'} value={form[name]} placeholder={opts.placeholder} onChange={(e) => set({ [name]: e.target.value })} style={style} />
        )}
      </label>
    )
  }

  function select(name: 'countryName' | 'sector' | 'stage', label: string, options: string[]) {
    const current = form[name]
    // Las rondas antiguas pueden tener un valor fuera de la lista: se conserva.
    const all = current && !options.includes(current) ? [current, ...options] : options
    const mark = flagged.has(name)
    return (
      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <span style={{ ...caption, color: mark ? '#B83800' : caption.color }}>{label}{mark ? ' — elige' : ''}</span>
        <select
          name={name}
          value={current}
          aria-invalid={mark || undefined}
          onChange={(e) => set(name === 'countryName' ? { countryName: e.target.value, flagEmoji: COUNTRIES[e.target.value] ?? '' } : { [name]: e.target.value })}
          style={mark ? { ...control, borderColor: '#FF4F00', borderWidth: 2 } : control}
        >
          <option value="">— Elegir —</option>
          {all.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </label>
    )
  }

  const amount = parseUsd(form.amountUsd)
  const valuation = parseUsd(form.postValuationUsd)

  return (
    <>
      <div style={{ border: '1px solid #121212', padding: '20px', marginBottom: '16px' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ ...heading, margin: 0 }}>Pegar ronda</span>
          <span style={{ fontSize: '12px', color: '#666' }}>
            Una línea por campo (EMPRESA:, SITIO:, PAIS:…). Llena el formulario de abajo; no guarda ni publica.
            {editingId ? ' Estás editando: solo se reemplazan los campos que traiga el texto.' : ''}
          </span>
          <textarea
            name="pegar"
            rows={6}
            value={pasted}
            onChange={(e) => paste(e.target.value)}
            placeholder={'EMPRESA:\nSITIO:\nPAIS:\nSECTOR:\nETAPA:\nMONTO_USD:'}
            style={{ ...control, fontFamily: 'monospace', resize: 'vertical' }}
          />
        </label>
      </div>

      <div style={{ border: '1px solid #DEDEDE', padding: '20px', marginBottom: '32px' }}>
        <p style={{ ...heading, marginTop: 0 }}>{editingId ? 'Editar ronda' : 'Agregar ronda'}</p>
        <div style={grid}>
          {field('startupName', 'Empresa')}
          {field('websiteUrl', 'Sitio web', { placeholder: 'https://' })}
          {select('countryName', 'País', Object.keys(COUNTRIES))}
          {select('sector', 'Sector', SECTORS)}
          {select('stage', 'Etapa', STAGES)}
          <div>
            {!form.amountUndisclosed && field('amountUsd', 'Monto en US$ (solo número)', { placeholder: '28000000' })}
            <label style={{ display: 'flex', gap: '6px', alignItems: 'center', fontSize: '12px', marginTop: '6px' }}>
              <input type="checkbox" checked={form.amountUndisclosed} onChange={(e) => set({ amountUndisclosed: e.target.checked })} />
              Monto no revelado
            </label>
            {!form.amountUndisclosed && (amount || form.amountLabel) && (
              <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>Se verá como {amount ? formatUsd(amount) : form.amountLabel}</p>
            )}
          </div>
          {field('announcedOn', 'Fecha en que se hizo pública', { type: 'date' })}
          {field('flagEmoji', 'Bandera (emoji)')}
        </div>
        {field('description', `Descripción (${form.description.length}/${MAX_DESCRIPTION})`, { rows: 3 })}

        <p style={heading}>Detalle público</p>
        <div style={grid}>
          {field('leadInvestor', 'Lidera')}
          {field('coInvestors', 'También invierten (separados por ;)')}
          <div>
            {field('postValuationUsd', 'Valorización tras la ronda, US$')}
            {valuation && <p style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>{formatUsd(valuation)}</p>}
          </div>
          {field('stakeSoldPct', 'Participación vendida (%)')}
          {field('foundersStakePct', 'Conservan los fundadores (%)')}
          {field('columnUrl', 'Columna relacionada (enlace)')}
        </div>
        {field('useOfFunds', 'Para qué', { rows: 2 })}

        <p style={heading}>Fuente principal</p>
        <div style={grid}>
          {field('sourceOutlet', 'Medio')}
          {field('sourceUrl', 'Enlace')}
          {field('sourceTitle', 'Título de la nota')}
          {field('sourceDate', 'Fecha de la nota', { type: 'date' })}
        </div>

        <p style={heading}>Solo interno (no se publica)</p>
        <div style={grid}>
          {field('tags', 'Etiquetas (separadas por coma)')}
          {field('consultedOn', 'Fecha de consulta', { type: 'date' })}
          {field('source2Outlet', 'Fuente secundaria: medio')}
          {field('source2Url', 'Fuente secundaria: enlace')}
          {field('source2Title', 'Fuente secundaria: título')}
          {field('source2Date', 'Fuente secundaria: fecha', { type: 'date' })}
        </div>
        {field('notes', 'Notas', { rows: 3 })}

        <p style={heading}>Publicación</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
          {logoInput}
          <span style={caption}>Logo (opcional)</span>
          {form.logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.logoUrl} alt="" style={{ width: 36, height: 36, objectFit: 'contain', border: '1px solid #DEDEDE' }} />
          )}
          <button type="button" onClick={openLogo} disabled={uploadingLogo} style={{ ...button, fontWeight: 400, background: '#fff' }}>
            {uploadingLogo ? 'Subiendo…' : form.logoUrl ? 'Cambiar logo' : 'Subir logo'}
          </button>
          {form.logoUrl && (
            <button type="button" onClick={() => set({ logoUrl: '' })} style={{ fontSize: '12px', color: '#767676', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer' }}>
              Quitar
            </button>
          )}
        </div>
        <div style={grid}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={caption}>Orden en portada</span>
            <input type="number" value={form.sortOrder} onChange={(e) => set({ sortOrder: Number(e.target.value) || 0 })} style={control} />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <input type="checkbox" checked={form.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
            Visible en el home y en /radar
          </label>
        </div>

        {/* Junto al botón de guardar: es donde se revisa antes de confirmar. */}
        {(issues.length > 0 || warnings.length > 0) && (
          <div role="status" style={{ border: '1px solid #E0A800', background: '#FFF8E1', padding: '12px 16px', marginBottom: '12px', fontSize: '13px' }}>
            <strong>Revisa antes de guardar</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: '18px', listStyle: 'disc' }}>
              {issues.map((i, n) => <li key={`i${n}`}>{i.message}</li>)}
              {warnings.map((w) => <li key={w}>{w}</li>)}
            </ul>
          </div>
        )}
        {error && <p role="alert" style={{ fontSize: '13px', color: '#B83800', marginBottom: '12px' }}>{error}</p>}
        {notice && <p role="status" style={{ fontSize: '13px', color: '#1B6B3A', marginBottom: '12px' }}>{notice}</p>}

        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => { onSave() }} disabled={isPending} style={{ ...button, color: '#fff', background: '#121212', opacity: isPending ? 0.5 : 1 }}>
            {editingId ? 'Guardar cambios' : 'Agregar'}
          </button>
          {(editingId || started) && (
            <button onClick={() => { paste(''); onCancel() }} style={{ ...button, fontWeight: 400, color: '#666', background: 'transparent', borderColor: '#DEDEDE' }}>
              {editingId ? 'Cancelar' : 'Limpiar'}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
