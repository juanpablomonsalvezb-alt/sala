'use client'

import { useCallback, useState, useTransition } from 'react'
import Link from 'next/link'
import { createRadarDeal, updateRadarDeal, deleteRadarDeal, type RadarDealInput } from './_actions'
import { useFileUpload } from '@/components/use-file-upload'

type Deal = {
  id: string
  country_name: string
  flag_emoji: string
  amount_label: string
  startup_name: string
  stage: string
  sort_order: number
  is_active: boolean
  sector: string | null
  description: string | null
  website_url: string | null
  logo_url: string | null
}

const SECTORS = [
  'Fintech', 'AI', 'SaaS', 'Edtech', 'Proptech', 'Healthtech',
  'E-commerce', 'Logística', 'Agtech', 'Industria 4.0', 'Venture Capital', 'Otro',
]

const EMPTY: RadarDealInput = {
  countryName: '',
  flagEmoji: '',
  amountLabel: '',
  startupName: '',
  stage: '',
  sortOrder: 0,
  isActive: true,
  sector: '',
  description: '',
  websiteUrl: '',
  logoUrl: '',
}

export default function RadarClient({ initialDeals }: { initialDeals: Deal[] }) {
  const [deals, setDeals] = useState(initialDeals)
  const [form, setForm] = useState<RadarDealInput>(EMPTY)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const { input: logoInput, open: openLogo, uploading: uploadingLogo } =
    useFileUpload('image', useCallback((r) => {
      setForm((f) => ({ ...f, logoUrl: r.url }))
    }, []))

  function resetForm() {
    setForm(EMPTY)
    setEditingId(null)
  }

  function edit(deal: Deal) {
    setEditingId(deal.id)
    setForm({
      countryName: deal.country_name,
      flagEmoji: deal.flag_emoji,
      amountLabel: deal.amount_label,
      startupName: deal.startup_name,
      stage: deal.stage,
      sortOrder: deal.sort_order,
      isActive: deal.is_active,
      sector: deal.sector ?? '',
      description: deal.description ?? '',
      websiteUrl: deal.website_url ?? '',
      logoUrl: deal.logo_url ?? '',
    })
  }

  function save() {
    if (!form.countryName.trim() || !form.amountLabel.trim() || !form.startupName.trim()) {
      setError('País, monto y startup son obligatorios.')
      return
    }
    setError('')
    startTransition(async () => {
      const result = editingId
        ? await updateRadarDeal(editingId, form)
        : await createRadarDeal(form)
      if (result.error) {
        setError(result.error)
        return
      }
      if (editingId) {
        setDeals((prev) => prev.map((d) => (d.id === editingId ? { ...d, ...toRow(form) } : d)))
      } else {
        setDeals((prev) => [...prev, { id: crypto.randomUUID(), ...toRow(form) }])
      }
      resetForm()
    })
  }

  function remove(id: string) {
    startTransition(async () => {
      const result = await deleteRadarDeal(id)
      if (result.error) {
        setError(result.error)
        return
      }
      setDeals((prev) => prev.filter((d) => d.id !== id))
    })
  }

  return (
    <main className="flex-1 overflow-y-auto" style={{ maxWidth: '760px', width: '100%', margin: '0 auto', padding: '48px 24px', fontFamily: 'var(--font-sans, sans-serif)' }}>
      <Link href="/dashboard" style={{ fontSize: '13px', color: '#666', textDecoration: 'none' }}>
        ← Dashboard
      </Link>

      <h1 style={{ fontFamily: "'Libre Baskerville', Georgia, serif", fontSize: '32px', fontWeight: 700, margin: '20px 0 8px' }}>
        Radar de funding
      </h1>
      <p style={{ fontSize: '13px', color: '#666', marginBottom: '32px' }}>
        Hasta 4 se ven en la grilla de la home. Todas las que marques "Visible" aparecen
        además en el directorio público{' '}
        <Link href="/radar" style={{ color: '#FF4F00' }}>/radar</Link>.
        Para proyectos que aún no levantan ronda, usa el{' '}
        <Link href="/dashboard/semillero" style={{ color: '#FF4F00' }}>Semillero</Link>.
      </p>

      {error && (
        <p style={{ fontSize: '13px', color: '#FF4F00', marginBottom: '16px' }}>{error}</p>
      )}

      <div style={{ border: '1px solid #DEDEDE', padding: '20px', marginBottom: '32px' }}>
        <p style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#666', marginBottom: '16px' }}>
          {editingId ? 'Editar ronda' : 'Agregar ronda'}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          <Field label="País" value={form.countryName} onChange={(v) => setForm({ ...form, countryName: v })} placeholder="Chile" />
          <Field label="Bandera (emoji)" value={form.flagEmoji} onChange={(v) => setForm({ ...form, flagEmoji: v })} placeholder="🇨🇱" />
          <Field label="Monto" value={form.amountLabel} onChange={(v) => setForm({ ...form, amountLabel: v })} placeholder="$12M" />
          <Field label="Etapa" value={form.stage} onChange={(v) => setForm({ ...form, stage: v })} placeholder="Serie A" />
          <Field label="Startup" value={form.startupName} onChange={(v) => setForm({ ...form, startupName: v })} placeholder="Fintoc" />
          <Field
            label="Orden"
            value={String(form.sortOrder)}
            onChange={(v) => setForm({ ...form, sortOrder: Number(v) || 0 })}
            placeholder="0"
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#999' }}>Sector</span>
            <select
              value={form.sector}
              onChange={(e) => setForm({ ...form, sector: e.target.value })}
              style={{ fontSize: '13px', border: '1px solid #DEDEDE', padding: '8px 10px', outline: 'none', background: '#fff' }}
            >
              <option value="">— Sin sector —</option>
              {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <Field label="Sitio web" value={form.websiteUrl} onChange={(v) => setForm({ ...form, websiteUrl: v })} placeholder="https://fintoc.com" />
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '12px' }}>
          <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#999' }}>Descripción corta</span>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Qué hace el startup, en una o dos frases."
            rows={2}
            style={{ fontSize: '13px', border: '1px solid #DEDEDE', padding: '8px 10px', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
          />
        </label>

        <div style={{ marginBottom: '16px' }}>
          {logoInput}
          <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#999', display: 'block', marginBottom: '6px' }}>
            Logo (opcional)
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {form.logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.logoUrl} alt="" style={{ width: 36, height: 36, objectFit: 'contain', border: '1px solid #DEDEDE' }} />
            )}
            <button
              type="button"
              onClick={openLogo}
              disabled={uploadingLogo}
              style={{ fontSize: '12px', color: '#121212', background: '#fff', border: '1px solid #121212', padding: '6px 14px', cursor: uploadingLogo ? 'wait' : 'pointer' }}
            >
              {uploadingLogo ? 'Subiendo…' : form.logoUrl ? 'Cambiar logo' : 'Subir logo'}
            </button>
            {form.logoUrl && (
              <button
                type="button"
                onClick={() => setForm({ ...form, logoUrl: '' })}
                style={{ fontSize: '12px', color: '#999', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer' }}
              >
                Quitar
              </button>
            )}
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#333', marginBottom: '16px' }}>
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
          Visible en el home y en /radar
        </label>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={save}
            disabled={isPending}
            style={{
              fontSize: '13px', fontWeight: 600, color: '#fff', background: '#121212',
              border: '1px solid #121212', padding: '8px 20px', cursor: 'pointer',
              opacity: isPending ? 0.5 : 1,
            }}
          >
            {editingId ? 'Guardar cambios' : 'Agregar'}
          </button>
          {editingId && (
            <button
              onClick={resetForm}
              style={{ fontSize: '13px', color: '#666', background: 'transparent', border: '1px solid #DEDEDE', padding: '8px 20px', cursor: 'pointer' }}
            >
              Cancelar
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', background: '#DEDEDE' }}>
        {deals.length === 0 && (
          <p style={{ fontSize: '13px', color: '#999', padding: '16px', background: '#fff' }}>
            Sin rondas todavía.
          </p>
        )}
        {deals.map((deal) => (
          <div key={deal.id} style={{ background: '#fff', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ fontSize: '13px', color: '#121212' }}>
              {deal.flag_emoji} <strong>{deal.country_name}</strong> · {deal.amount_label} · {deal.startup_name} · {deal.stage}
              {deal.sector && <span style={{ color: '#999' }}> · {deal.sector}</span>}
              {!deal.is_active && <span style={{ color: '#999', marginLeft: '8px' }}>(oculto)</span>}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
              <button onClick={() => edit(deal)} style={{ fontSize: '12px', color: '#666', background: 'none', border: 'none', cursor: 'pointer' }}>
                Editar
              </button>
              <button onClick={() => remove(deal.id)} style={{ fontSize: '12px', color: '#FF4F00', background: 'none', border: 'none', cursor: 'pointer' }}>
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}

function toRow(form: RadarDealInput): Omit<Deal, 'id'> {
  return {
    country_name: form.countryName,
    flag_emoji: form.flagEmoji,
    amount_label: form.amountLabel,
    startup_name: form.startupName,
    stage: form.stage,
    sort_order: form.sortOrder,
    is_active: form.isActive,
    sector: form.sector || null,
    description: form.description || null,
    website_url: form.websiteUrl || null,
    logo_url: form.logoUrl || null,
  }
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder: string
}) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#999' }}>{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ fontSize: '13px', border: '1px solid #DEDEDE', padding: '8px 10px', outline: 'none' }}
      />
    </label>
  )
}
