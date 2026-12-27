'use client'

import type { CSSProperties } from 'react'
import {
  COLUMN_COUNTRIES,
  COLUMN_SECTORS,
  COLUMN_STAGES,
  SOURCE_KINDS,
} from '@/lib/column-taxonomy'
import {
  SUBTITLE_MAX,
  SUBTITLE_MIN,
  SUMMARY_LINE_MAX,
  FACT_STALE_DAYS,
  daysBetween,
  type ColumnSource,
} from '@/lib/column-rules'

export type ColumnFieldsValue = {
  subtitle: string
  coverAlt: string
  summary: string[]
  factDate: string
  factDateConfirmed: boolean
  country: string
  countriesExtra: string[]
  sectorsExtra: string[]
  stage: string
  sources: ColumnSource[]
}

const LABEL: CSSProperties = {
  display: 'block',
  fontSize: '10px',
  textTransform: 'uppercase',
  letterSpacing: '0.12em',
  color: '#666',
  fontWeight: 600,
  marginBottom: '6px',
  fontFamily: 'var(--font-sans, sans-serif)',
}
const INPUT: CSSProperties = {
  width: '100%',
  fontFamily: 'var(--font-sans, sans-serif)',
  fontSize: '14px',
  color: '#121212',
  background: '#fff',
  border: '1px solid #DEDEDE',
  borderRadius: '6px',
  padding: '9px 12px',
  outline: 'none',
}
const SECTION: CSSProperties = { display: 'flex', flexDirection: 'column', gap: '12px' }
const NUM: CSSProperties = { fontFamily: 'var(--font-sans, sans-serif)', fontVariantNumeric: 'tabular-nums' }
const HINT: CSSProperties = { ...NUM, fontSize: '11px', color: '#767676' }

const EMPTY_SOURCE: ColumnSource = { title: '', publisher: '', url: '', sourceDate: '', kind: '' }

function MultiCheck({
  options, value, max, onChange,
}: { options: readonly string[]; value: string[]; max: number; onChange: (v: string[]) => void }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
      {options.map((o) => {
        const on = value.includes(o)
        const locked = !on && value.length >= max
        return (
          <button
            key={o}
            type="button"
            disabled={locked}
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((v) => v !== o) : [...value, o])}
            style={{
              fontSize: '12px', padding: '4px 10px', borderRadius: '999px',
              border: `1px solid ${on ? '#121212' : '#DEDEDE'}`,
              background: on ? '#121212' : '#fff', color: on ? '#fff' : '#121212',
              opacity: locked ? 0.4 : 1, cursor: locked ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--font-sans, sans-serif)',
            }}
          >
            {o}
          </button>
        )
      })}
    </div>
  )
}

// Bajada, resumen, fecha del hecho, clasificación y fuentes. La portada y los
// mencionados viven en sus propios campos; sector principal en SeoFields.
export function ColumnFields({
  value, onChange, sector, onSectorChange, columnKind,
}: {
  value: ColumnFieldsValue
  onChange: (v: ColumnFieldsValue) => void
  sector: string
  onSectorChange: (v: string) => void
  columnKind: 'analisis' | 'opinion'
}) {
  const set = <K extends keyof ColumnFieldsValue>(k: K, v: ColumnFieldsValue[K]) => onChange({ ...value, [k]: v })
  const summary = [0, 1, 2].map((i) => value.summary[i] ?? '')
  const stale = value.factDate ? daysBetween(value.factDate, new Date()) > FACT_STALE_DAYS : false
  const sectorOptions: string[] = [...COLUMN_SECTORS]
  if (sector && !sectorOptions.includes(sector)) sectorOptions.unshift(sector)
  const stages: readonly string[] = COLUMN_STAGES

  function setSource(i: number, patch: Partial<ColumnSource>) {
    set('sources', value.sources.map((s, j) => (j === i ? { ...s, ...patch } : s)))
  }
  function moveSource(i: number, dir: -1 | 1) {
    const j = i + dir
    if (j < 0 || j >= value.sources.length) return
    const next = [...value.sources]
    ;[next[i], next[j]] = [next[j], next[i]]
    set('sources', next)
  }

  return (
    <>
      <div style={SECTION}>
        <span style={LABEL}>Bajada y resumen</span>
        <div id="field-subtitle">
          <label style={LABEL} htmlFor="subtitle-input">
            Bajada (<span style={NUM}>{value.subtitle.trim().length}</span> / {SUBTITLE_MIN}–{SUBTITLE_MAX} caracteres)
          </label>
          <textarea
            id="subtitle-input" rows={2} value={value.subtitle}
            onChange={(e) => set('subtitle', e.target.value.slice(0, SUBTITLE_MAX + 40))}
            placeholder="Una o dos frases que expliquen la noticia."
            style={{ ...INPUT, resize: 'vertical' }}
          />
        </div>
        <div id="field-summary">
          <span style={LABEL}>Resumen en 3 líneas (hasta {SUMMARY_LINE_MAX} caracteres cada una)</span>
          {['Qué pasó', 'Por qué importa', 'Qué mirar ahora'].map((ph, i) => (
            <div key={ph} style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
              <input
                type="text" aria-label={`Resumen, línea ${i + 1}: ${ph}`} value={summary[i]} placeholder={ph}
                onChange={(e) => set('summary', summary.map((s, j) => (j === i ? e.target.value : s)))}
                style={INPUT}
              />
              <span style={{ ...HINT, width: '44px', textAlign: 'right', color: summary[i].trim().length > SUMMARY_LINE_MAX ? '#FF4F00' : '#767676' }}>
                {summary[i].trim().length}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div style={SECTION}>
        <span style={LABEL}>Fecha del hecho</span>
        <div id="field-fact-date" style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="date" aria-label="Fecha del hecho" value={value.factDate}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => set('factDate', e.target.value)}
            style={{ ...INPUT, ...NUM, width: 'auto' }}
          />
          {stale && (
            <label style={{ display: 'flex', gap: '6px', alignItems: 'center', fontSize: '13px', fontFamily: 'var(--font-sans, sans-serif)' }}>
              <input
                type="checkbox" checked={value.factDateConfirmed}
                onChange={(e) => set('factDateConfirmed', e.target.checked)}
              />
              Confirmo que sigue vigente (el hecho tiene más de {FACT_STALE_DAYS} días)
            </label>
          )}
        </div>
      </div>

      <div style={SECTION}>
        <span style={LABEL}>Clasificación</span>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 180px' }} id="field-country">
            <label style={LABEL} htmlFor="country-select">País principal (opcional)</label>
            <select id="country-select" value={value.country} onChange={(e) => set('country', e.target.value)} style={INPUT}>
              <option value="">Sin país (columna general)</option>
              {COLUMN_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ flex: '1 1 180px' }} id="field-sector">
            <label style={LABEL} htmlFor="sector-select">Sector principal</label>
            <select id="sector-select" value={sector} onChange={(e) => onSectorChange(e.target.value)} style={INPUT}>
              <option value="">— Elige —</option>
              {sectorOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ flex: '1 1 180px' }} id="field-stage">
            <label style={LABEL} htmlFor="stage-select">Etapa (opcional)</label>
            <select id="stage-select" value={value.stage} onChange={(e) => set('stage', e.target.value)} style={INPUT}>
              <option value="">Sin etapa (columna general)</option>
              {stages.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div>
          <span style={LABEL}>Otros países (opcional)</span>
          <MultiCheck
            options={COLUMN_COUNTRIES.filter((c) => c !== value.country)}
            value={value.countriesExtra.filter((c) => c !== value.country)}
            max={6} onChange={(v) => set('countriesExtra', v)}
          />
        </div>
        <div>
          <span style={LABEL}>Otros sectores (hasta 2, opcional)</span>
          <MultiCheck
            options={COLUMN_SECTORS.filter((c) => c !== sector)}
            value={value.sectorsExtra.filter((c) => c !== sector)}
            max={2} onChange={(v) => set('sectorsExtra', v)}
          />
        </div>
      </div>

      <div style={SECTION} id="field-sources">
        <span style={LABEL}>Fuentes (mínimo 2, al menos una primaria o de prensa)</span>
        {value.sources.map((s, i) => (
          <div key={i} style={{ border: '1px solid #DEDEDE', borderRadius: '6px', padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input type="text" aria-label={`Fuente ${i + 1}: título`} placeholder="Título" value={s.title}
                onChange={(e) => setSource(i, { title: e.target.value })} style={INPUT} />
              <input type="text" aria-label={`Fuente ${i + 1}: medio u organización`} placeholder="Medio u organización" value={s.publisher}
                onChange={(e) => setSource(i, { publisher: e.target.value })} style={INPUT} />
            </div>
            <input type="url" aria-label={`Fuente ${i + 1}: URL`} placeholder={s.isOwn ? 'URL (opcional en fuentes propias)' : 'https://…'} value={s.url}
              onChange={(e) => setSource(i, { url: e.target.value })} style={INPUT} />
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center', fontSize: '13px', fontFamily: 'var(--font-sans, sans-serif)' }}>
              <label style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <input type="checkbox" checked={!!s.isOwn}
                  onChange={(e) => setSource(i, e.target.checked ? { isOwn: true, kind: 'primaria', isPublic: false } : { isOwn: false, isPublic: true })} />
                Fuente propia (entrevista, correo o documento)
              </label>
              <label style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <input type="checkbox" checked={s.isPublic !== false} onChange={(e) => setSource(i, { isPublic: e.target.checked })} />
                Visible al público
              </label>
              <label style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                Consultada el
                <input type="date" aria-label={`Fuente ${i + 1}: fecha de consulta`} value={s.consultedAt ?? ''}
                  onChange={(e) => setSource(i, { consultedAt: e.target.value })} style={{ ...INPUT, ...NUM, width: 'auto' }} />
              </label>
            </div>
            <input type="text" aria-label={`Fuente ${i + 1}: referencia interna`} placeholder={`Referencia interna (nunca se publica)${s.isOwn ? ' · obligatoria' : ''}`}
              value={s.internalRef ?? ''} onChange={(e) => setSource(i, { internalRef: e.target.value })} style={INPUT} />
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <select aria-label={`Fuente ${i + 1}: tipo`} value={s.kind}
                onChange={(e) => setSource(i, { kind: e.target.value as ColumnSource['kind'] })}
                style={{ ...INPUT, flex: '1 1 260px', width: 'auto' }}>
                <option value="">— Tipo de fuente —</option>
                {SOURCE_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
              </select>
              <input type="date" aria-label={`Fuente ${i + 1}: fecha`} value={s.sourceDate}
                onChange={(e) => setSource(i, { sourceDate: e.target.value })} style={{ ...INPUT, ...NUM, width: 'auto' }} />
              <button type="button" onClick={() => moveSource(i, -1)} disabled={i === 0} aria-label="Subir fuente" style={{ ...INPUT, width: 'auto', cursor: 'pointer' }}>↑</button>
              <button type="button" onClick={() => moveSource(i, 1)} disabled={i === value.sources.length - 1} aria-label="Bajar fuente" style={{ ...INPUT, width: 'auto', cursor: 'pointer' }}>↓</button>
              <button type="button" onClick={() => set('sources', value.sources.filter((_, j) => j !== i))} style={{ ...INPUT, width: 'auto', cursor: 'pointer', color: '#FF4F00' }}>Quitar</button>
            </div>
          </div>
        ))}
        <button
          type="button" onClick={() => set('sources', [...value.sources, { ...EMPTY_SOURCE }])}
          style={{ ...INPUT, width: 'auto', alignSelf: 'flex-start', cursor: 'pointer' }}
        >
          + Agregar fuente
        </button>
      </div>
    </>
  )
}
