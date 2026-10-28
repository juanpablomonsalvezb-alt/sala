'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import { createCompany } from '../_company-actions'
import { useFileUpload } from '@/components/use-file-upload'
import type { CompanyKind, MentionCompany } from '@/lib/mentions'

const LABEL: Record<CompanyKind, string> = {
  startup: 'Startup',
  fondo_vc: 'Fondo VC',
  corporacion: 'Corporación',
  banco: 'Banco',
}

// Buscador de empresas para "Mencionados en este artículo". Si la empresa no
// existe, se crea ahí mismo (nombre, tipo, logo opcional).
export default function MentionsField({
  options,
  value,
  onChange,
  onOptionAdded,
}: {
  options: MentionCompany[]
  value: MentionCompany[]
  onChange: (next: MentionCompany[]) => void
  onOptionAdded: (company: MentionCompany) => void
}) {
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const [kind, setKind] = useState<CompanyKind>('startup')
  const [logoUrl, setLogoUrl] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const { input: logoInput, open: openLogo, uploading } = useFileUpload('image', (r) => {
    setLogoUrl(r.url)
  })

  const selectedIds = new Set(value.map((c) => c.id))
  const q = query.trim().toLowerCase()
  const matches = options
    .filter((c) => !selectedIds.has(c.id))
    .filter((c) => !q || c.name.toLowerCase().includes(q))
    .slice(0, 6)
  const exactExists = options.some((c) => c.name.toLowerCase() === q)

  function add(company: MentionCompany) {
    onChange([...value, company])
    setQuery('')
  }

  function remove(id: string) {
    onChange(value.filter((c) => c.id !== id))
  }

  function create() {
    setError('')
    startTransition(async () => {
      const result = await createCompany({ name: query, kind, logoUrl, websiteUrl })
      if (result.error || !result.company) {
        setError(result.error ?? 'No se pudo crear la empresa.')
        return
      }
      onOptionAdded(result.company)
      add(result.company)
      setCreating(false)
      setLogoUrl('')
      setWebsiteUrl('')
    })
  }

  const label = {
    display: 'block',
    fontSize: '11px',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.12em',
    color: '#666',
    fontWeight: 600,
    fontFamily: 'var(--font-sans, sans-serif)',
    marginBottom: '8px',
  }
  const btn = {
    fontSize: '12px',
    color: '#121212',
    background: '#fff',
    border: '1px solid #121212',
    padding: '6px 12px',
    cursor: 'pointer',
    fontFamily: 'var(--font-sans, sans-serif)',
  }

  return (
    <div>
      <span style={label}>Mencionados en este artículo</span>

      {value.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
          {value.map((c) => (
            <span
              key={c.id}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                border: '1px solid #DEDEDE',
                borderRadius: '999px',
                padding: '3px 6px 3px 10px',
                fontSize: '13px',
                fontFamily: 'var(--font-sans, sans-serif)',
              }}
            >
              {c.name}
              <span className="text-[11px] text-[#666]">{LABEL[c.kind]}</span>
              <button
                type="button"
                onClick={() => remove(c.id)}
                aria-label={`Quitar ${c.name}`}
                style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#666', fontSize: '14px' }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setCreating(false)
        }}
        placeholder="Escribe una startup o fondo, por ejemplo: Caju"
        style={{
          width: '100%',
          maxWidth: '420px',
          border: '1px solid #DEDEDE',
          padding: '8px 10px',
          fontSize: '14px',
          fontFamily: 'var(--font-sans, sans-serif)',
          outline: 'none',
        }}
      />

      {q && (
        <div style={{ marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '420px' }}>
          {matches.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => add(c)}
              style={{ ...btn, textAlign: 'left', display: 'flex', justifyContent: 'space-between' }}
            >
              <span>{c.name}</span>
              <span style={{ color: '#666' }}>{LABEL[c.kind]}</span>
            </button>
          ))}

          {!exactExists && !creating && (
            <button
              type="button"
              onClick={() => {
                setKind('startup')
                setCreating(true)
              }}
              style={{ ...btn, textAlign: 'left', borderStyle: 'dashed' }}
            >
              + Crear «{query.trim()}»
            </button>
          )}

          {creating && (
            <div style={{ border: '1px solid #DEDEDE', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '14px', fontSize: '13px', fontFamily: 'var(--font-sans, sans-serif)' }}>
                {(['startup', 'fondo_vc', 'corporacion', 'banco'] as CompanyKind[]).map((k) => (
                  <label key={k} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                    <input type="radio" checked={kind === k} onChange={() => setKind(k)} />
                    {LABEL[k]}
                  </label>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {logoUrl ? (
                  <div className="relative w-10 h-10 shrink-0 border border-[#E0E0E0] bg-[#FAFAFA]">
                    <Image src={logoUrl} alt="" fill className="object-contain p-1" sizes="40px" />
                  </div>
                ) : null}
                <button type="button" onClick={openLogo} disabled={uploading} style={btn}>
                  {uploading ? 'Subiendo…' : logoUrl ? 'Cambiar logo' : 'Subir logo (opcional)'}
                </button>
                {logoInput}
              </div>

              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="Sitio web (opcional)"
                style={{ border: '1px solid #DEDEDE', padding: '6px 8px', fontSize: '13px', fontFamily: 'var(--font-sans, sans-serif)' }}
              />

              {error && <p style={{ fontSize: '12px', color: '#B00020', margin: 0 }}>{error}</p>}

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={create}
                  disabled={isPending || uploading}
                  style={{ ...btn, background: '#121212', color: '#fff', cursor: isPending ? 'wait' : 'pointer' }}
                >
                  {isPending ? 'Creando…' : 'Crear y agregar'}
                </button>
                <button type="button" onClick={() => setCreating(false)} style={btn}>
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
