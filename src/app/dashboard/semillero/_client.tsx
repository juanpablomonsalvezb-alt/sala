'use client'

import { useCallback, useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  createSemilleroProject, updateSemilleroProject, deleteSemilleroProject, type SemilleroInput,
} from './_actions'
import { SEMILLERO_STAGES, stageLabel } from '@/lib/semillero-shared'
import { useFileUpload } from '@/components/use-file-upload'

type Project = {
  id: string; name: string; tagline: string; country_name: string; flag_emoji: string
  stage: string; sector: string | null; founder_name: string | null; milestone: string | null
  website_url: string | null; linkedin_url: string | null; logo_url: string | null
  sort_order: number; is_active: boolean
}

const SECTORS = [
  'Fintech', 'AI', 'SaaS', 'Edtech', 'Proptech', 'Healthtech',
  'E-commerce', 'Logística', 'Agtech', 'Otro',
]

const EMPTY: SemilleroInput = {
  name: '', tagline: '', countryName: '', flagEmoji: '', stage: 'idea', sector: '',
  founderName: '', milestone: '', websiteUrl: '', linkedinUrl: '', logoUrl: '',
  sortOrder: 0, isActive: true,
}

export default function SemilleroAdminClient({ initialProjects }: { initialProjects: Project[] }) {
  const router = useRouter()
  const [projects, setProjects] = useState(initialProjects)
  // router.refresh() trae la lista nueva del servidor: la reflejamos en el estado local.
  useEffect(() => setProjects(initialProjects), [initialProjects])
  const [form, setForm] = useState<SemilleroInput>(EMPTY)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const { input: logoInput, open: openLogo, uploading: uploadingLogo } =
    useFileUpload('image', useCallback((r) => setForm((f) => ({ ...f, logoUrl: r.url })), []))

  function reset() { setForm(EMPTY); setEditingId(null) }

  function edit(p: Project) {
    setEditingId(p.id)
    setForm({
      name: p.name, tagline: p.tagline, countryName: p.country_name, flagEmoji: p.flag_emoji,
      stage: p.stage, sector: p.sector ?? '', founderName: p.founder_name ?? '',
      milestone: p.milestone ?? '', websiteUrl: p.website_url ?? '', linkedinUrl: p.linkedin_url ?? '',
      logoUrl: p.logo_url ?? '', sortOrder: p.sort_order, isActive: p.is_active,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function save() {
    setError('')
    startTransition(async () => {
      const result = editingId
        ? await updateSemilleroProject(editingId, form)
        : await createSemilleroProject(form)
      if (result.error) { setError(result.error); return }
      reset()
      router.refresh()
    })
  }

  function remove(id: string) {
    startTransition(async () => {
      const result = await deleteSemilleroProject(id)
      if (result.error) { setError(result.error); return }
      setProjects((prev) => prev.filter((p) => p.id !== id))
    })
  }

  const label = { fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#999' } as const
  const box = { fontSize: '13px', border: '1px solid #DEDEDE', padding: '8px 10px', outline: 'none', background: '#fff', fontFamily: 'inherit' } as const

  const text = (k: keyof SemilleroInput, title: string, placeholder = '') => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <span style={label}>{title}</span>
      <input type="text" value={String(form[k])} placeholder={placeholder}
        onChange={(e) => setForm({ ...form, [k]: e.target.value })} style={box} />
    </label>
  )

  return (
    <main className="flex-1 overflow-y-auto" style={{ maxWidth: '760px', width: '100%', margin: '0 auto', padding: '48px 24px', fontFamily: 'var(--font-sans, sans-serif)' }}>
      <Link href="/dashboard" style={{ fontSize: '13px', color: '#666', textDecoration: 'none' }}>← Dashboard</Link>
      <h1 style={{ fontFamily: "'Libre Baskerville', Georgia, serif", fontSize: '32px', fontWeight: 700, margin: '20px 0 8px' }}>
        Semillero
      </h1>
      <p style={{ fontSize: '13px', color: '#666', marginBottom: '32px' }}>
        Proyectos que apenas empiezan. Los "Visibles" aparecen en{' '}
        <Link href="/radar/semillero" style={{ color: '#FF4F00' }}>/radar/semillero</Link>{' '}
        y los 3 primeros por orden, en la portada.
      </p>

      <div style={{ border: '1px solid #DEDEDE', padding: '20px', marginBottom: '32px' }}>
        <p style={{ ...label, fontWeight: 600, fontSize: '11px', letterSpacing: '0.08em', marginBottom: '16px' }}>
          {editingId ? 'Editar proyecto' : 'Agregar proyecto'}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          {text('name', 'Nombre', 'Mi startup')}
          {text('founderName', 'Fundador/a (opcional)', 'Ana Pérez')}
          {text('countryName', 'País', 'Chile')}
          {text('flagEmoji', 'Bandera (emoji)', '🇨🇱')}
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={label}>Etapa</span>
            <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} style={box}>
              {SEMILLERO_STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={label}>Sector</span>
            <select value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} style={box}>
              <option value="">— Sin sector —</option>
              {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '12px' }}>
          <span style={label}>Qué hace (una frase, máx. 200)</span>
          <textarea rows={2} value={form.tagline} maxLength={200}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            placeholder="Ayudamos a pequeños negocios a cobrar por WhatsApp." style={{ ...box, resize: 'vertical' }} />
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          {text('milestone', 'Último hito (opcional)', '50 pilotos en marzo')}
          {text('websiteUrl', 'Sitio web', 'https://')}
          {text('linkedinUrl', 'LinkedIn', 'https://linkedin.com/in/')}
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={label}>Orden (menor = primero)</span>
            <input type="number" value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) || 0 })} style={box} />
          </label>
        </div>

        <div style={{ marginBottom: '16px' }}>
          {logoInput}
          <span style={{ ...label, display: 'block', marginBottom: '6px' }}>Logo (opcional)</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {form.logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.logoUrl} alt="" style={{ width: 36, height: 36, objectFit: 'contain', border: '1px solid #DEDEDE' }} />
            )}
            <button type="button" onClick={openLogo} disabled={uploadingLogo}
              style={{ fontSize: '12px', color: '#121212', background: '#fff', border: '1px solid #121212', padding: '6px 14px', cursor: uploadingLogo ? 'wait' : 'pointer' }}>
              {uploadingLogo ? 'Subiendo…' : form.logoUrl ? 'Cambiar logo' : 'Subir logo'}
            </button>
            {form.logoUrl && (
              <button type="button" onClick={() => setForm({ ...form, logoUrl: '' })}
                style={{ fontSize: '12px', color: '#999', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer' }}>
                Quitar
              </button>
            )}
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#333', marginBottom: '16px' }}>
          <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
          Visible en /radar/semillero y en la portada
        </label>
        {error && <p role="alert" style={{ fontSize: '13px', color: '#FF4F00', marginBottom: '12px' }}>{error}</p>}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={save} disabled={isPending}
            style={{ fontSize: '13px', fontWeight: 600, color: '#fff', background: '#121212', border: '1px solid #121212', padding: '8px 20px', cursor: 'pointer', opacity: isPending ? 0.5 : 1 }}>
            {editingId ? 'Guardar cambios' : 'Agregar'}
          </button>
          {editingId && (
            <button onClick={reset}
              style={{ fontSize: '13px', color: '#666', background: 'transparent', border: '1px solid #DEDEDE', padding: '8px 20px', cursor: 'pointer' }}>
              Cancelar
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', background: '#DEDEDE' }}>
        {projects.length === 0 && (
          <p style={{ fontSize: '13px', color: '#999', padding: '16px', background: '#fff' }}>Sin proyectos todavía.</p>
        )}
        {projects.map((p) => (
          <div key={p.id} style={{ background: '#fff', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ fontSize: '13px', color: '#121212' }}>
              {p.flag_emoji} <strong>{p.name}</strong> · {p.country_name} · {stageLabel(p.stage)}
              {p.sector && <span style={{ color: '#999' }}> · {p.sector}</span>}
              {!p.is_active && <span style={{ color: '#999', marginLeft: '8px' }}>(oculto)</span>}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
              <button onClick={() => edit(p)} style={{ fontSize: '12px', color: '#666', background: 'none', border: 'none', cursor: 'pointer' }}>Editar</button>
              <button onClick={() => remove(p.id)} style={{ fontSize: '12px', color: '#FF4F00', background: 'none', border: 'none', cursor: 'pointer' }}>Eliminar</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
