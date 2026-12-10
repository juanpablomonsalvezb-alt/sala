'use client'

import { useCallback, useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  createSemilleroProject, updateSemilleroProject, deleteSemilleroProject, type SemilleroInput,
} from './_actions'
import { LOOKING_FOR_OPTIONS, MANUAL_BADGES, SEMILLERO_STAGES, stageLabel, type Founder, type Metric } from '@/lib/semillero-shared'
import { pickFile, uploadFile } from '@/lib/upload-client'
import { UPLOAD_CATEGORIES } from '@/lib/upload-config'
import { useFileUpload } from '@/components/use-file-upload'

type Project = {
  id: string; name: string; tagline: string; country_name: string; flag_emoji: string
  stage: string; sector: string | null; founder_name: string | null; milestone: string | null
  website_url: string | null; linkedin_url: string | null; logo_url: string | null
  sort_order: number; is_active: boolean
  slug: string | null; problem: string | null; solution: string | null
  founders: Founder[] | null; looking_for: string[] | null; metrics: Metric[] | null
  cover_url: string | null; badges: string[] | null; is_featured: boolean; startup_id: string | null
}

const SECTORS = [
  'Fintech', 'AI', 'SaaS', 'Edtech', 'Proptech', 'Healthtech',
  'E-commerce', 'Logística', 'Agtech', 'Otro',
]

const EMPTY: SemilleroInput = {
  name: '', tagline: '', countryName: '', flagEmoji: '', stage: 'idea', sector: '',
  founderName: '', milestone: '', websiteUrl: '', linkedinUrl: '', logoUrl: '',
  sortOrder: 0, isActive: true,
  slug: '', problem: '', solution: '', founders: [], lookingFor: [], metrics: [],
  coverUrl: '', badges: [], isFeatured: false,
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

  const { input: coverInput, open: openCover, uploading: uploadingCover } =
    useFileUpload('image', useCallback((r) => setForm((f) => ({ ...f, coverUrl: r.url })), []))

  const toggle = (k: 'lookingFor' | 'badges', v: string) =>
    setForm((f) => ({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] }))
  const setFounder = (i: number, patch: Partial<Founder>) =>
    setForm((f) => ({ ...f, founders: f.founders.map((x, k) => (k === i ? { ...x, ...patch } : x)) }))
  const setMetric = (i: number, patch: Partial<Metric>) =>
    setForm((f) => ({ ...f, metrics: f.metrics.map((x, k) => (k === i ? { ...x, ...patch } : x)) }))
  async function uploadFounderPhoto(i: number) {
    const file = await pickFile(UPLOAD_CATEGORIES.image.accept)
    if (!file) return
    try {
      const res = await uploadFile(file, 'image')
      setFounder(i, { photoUrl: res.url })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo subir la foto.')
    }
  }

  function reset() { setForm(EMPTY); setEditingId(null) }

  function edit(p: Project) {
    setEditingId(p.id)
    setForm({
      name: p.name, tagline: p.tagline, countryName: p.country_name, flagEmoji: p.flag_emoji,
      stage: p.stage, sector: p.sector ?? '', founderName: p.founder_name ?? '',
      milestone: p.milestone ?? '', websiteUrl: p.website_url ?? '', linkedinUrl: p.linkedin_url ?? '',
      logoUrl: p.logo_url ?? '', sortOrder: p.sort_order, isActive: p.is_active,
      slug: p.slug ?? '', problem: p.problem ?? '', solution: p.solution ?? '',
      founders: p.founders ?? [], lookingFor: p.looking_for ?? [], metrics: p.metrics ?? [],
      coverUrl: p.cover_url ?? '', badges: p.badges ?? [], isFeatured: p.is_featured,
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
    <main className="flex-1 overflow-y-auto" style={{ maxWidth: '820px', width: '100%', margin: '0 auto', padding: '48px 24px', fontFamily: 'var(--font-sans, sans-serif)' }}>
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


        <div style={{ borderTop: '1px solid #EFEFEF', paddingTop: '16px', marginTop: '4px', marginBottom: '12px' }}>
          <p style={{ ...label, fontWeight: 600, fontSize: '11px', letterSpacing: '0.08em', marginBottom: '4px' }}>Perfil público (lo que esté vacío no se muestra)</p>
          <p style={{ fontSize: '12px', color: '#999', marginBottom: '12px' }}>
            {form.slug ? <>Enlace: /radar/semillero/{form.slug}</> : 'El enlace se genera con el nombre al guardar.'}
          </p>
          {text('slug', 'Enlace (opcional)', 'mi-startup')}
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', margin: '12px 0' }}>
            <span style={label}>El problema</span>
            <textarea rows={3} value={form.problem} maxLength={1200} onChange={(e) => setForm({ ...form, problem: e.target.value })} style={{ ...box, resize: 'vertical' }} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '12px' }}>
            <span style={label}>La solución</span>
            <textarea rows={3} value={form.solution} maxLength={1200} onChange={(e) => setForm({ ...form, solution: e.target.value })} style={{ ...box, resize: 'vertical' }} />
          </label>

          <span style={{ ...label, display: 'block', marginBottom: '6px' }}>Qué busca ahora</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            {LOOKING_FOR_OPTIONS.map((o) => (
              <label key={o.value} style={{ fontSize: '13px', display: 'flex', gap: '6px', alignItems: 'center' }}>
                <input type="checkbox" checked={form.lookingFor.includes(o.value)} onChange={() => toggle('lookingFor', o.value)} /> {o.label}
              </label>
            ))}
          </div>

          <span style={{ ...label, display: 'block', marginBottom: '6px' }}>Sellos de Nebbuler (los de "Con columna" y "Hito verificado" se ponen solos)</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            {MANUAL_BADGES.map((b) => (
              <label key={b.value} style={{ fontSize: '13px', display: 'flex', gap: '6px', alignItems: 'center' }}>
                <input type="checkbox" checked={form.badges.includes(b.value)} onChange={() => toggle('badges', b.value)} /> {b.label}
              </label>
            ))}
          </div>

          <span style={{ ...label, display: 'block', marginBottom: '6px' }}>Fundadores</span>
          {form.founders.map((f, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
              <input placeholder="Nombre" value={f.name} onChange={(e) => setFounder(i, { name: e.target.value })} style={box} />
              <input placeholder="Cargo" value={f.role ?? ''} onChange={(e) => setFounder(i, { role: e.target.value })} style={box} />
              <input placeholder="LinkedIn https://" value={f.linkedinUrl ?? ''} onChange={(e) => setFounder(i, { linkedinUrl: e.target.value })} style={box} />
              <span style={{ display: 'flex', gap: '8px', fontSize: '12px' }}>
                <button type="button" onClick={() => uploadFounderPhoto(i)} style={{ background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer' }}>{f.photoUrl ? 'Foto ✓' : 'Foto'}</button>
                <button type="button" onClick={() => setForm({ ...form, founders: form.founders.filter((_, k) => k !== i) })} style={{ background: 'none', border: 'none', color: '#FF4F00', cursor: 'pointer' }}>Quitar</button>
              </span>
            </div>
          ))}
          <button type="button" onClick={() => setForm({ ...form, founders: [...form.founders, { name: '' }] })} style={{ fontSize: '12px', background: 'none', border: '1px solid #DEDEDE', padding: '4px 10px', cursor: 'pointer', marginBottom: '14px' }}>+ Agregar fundador</button>

          <span style={{ ...label, display: 'block', marginBottom: '6px' }}>Cifras (opcional, ej. "Clientes" / "12")</span>
          {form.metrics.map((m, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '8px', marginBottom: '8px' }}>
              <input placeholder="Qué mide" value={m.label} onChange={(e) => setMetric(i, { label: e.target.value })} style={box} />
              <input placeholder="Valor" value={m.value} onChange={(e) => setMetric(i, { value: e.target.value })} style={box} />
              <button type="button" onClick={() => setForm({ ...form, metrics: form.metrics.filter((_, k) => k !== i) })} style={{ background: 'none', border: 'none', color: '#FF4F00', cursor: 'pointer', fontSize: '12px' }}>Quitar</button>
            </div>
          ))}
          <button type="button" onClick={() => setForm({ ...form, metrics: [...form.metrics, { label: '', value: '' }] })} style={{ fontSize: '12px', background: 'none', border: '1px solid #DEDEDE', padding: '4px 10px', cursor: 'pointer', marginBottom: '14px' }}>+ Agregar cifra</button>

          <div style={{ marginBottom: '14px' }}>
            {coverInput}
            <span style={{ ...label, display: 'block', marginBottom: '6px' }}>Portada (opcional, horizontal)</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {form.coverUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.coverUrl} alt="" style={{ width: 96, height: 40, objectFit: 'cover', border: '1px solid #DEDEDE' }} />
              )}
              <button type="button" onClick={openCover} disabled={uploadingCover} style={{ fontSize: '12px', background: '#fff', border: '1px solid #121212', padding: '6px 14px', cursor: 'pointer' }}>
                {uploadingCover ? 'Subiendo…' : form.coverUrl ? 'Cambiar portada' : 'Subir portada'}
              </button>
              {form.coverUrl && <button type="button" onClick={() => setForm({ ...form, coverUrl: '' })} style={{ fontSize: '12px', color: '#999', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer' }}>Quitar</button>}
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
            Ejemplar destacado (solo uno a la vez; el anterior deja de serlo)
          </label>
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
              {p.is_featured && <span style={{ color: '#FF4F00', marginLeft: '8px' }}>(destacado)</span>}
              {p.startup_id && <span style={{ color: '#999', marginLeft: '8px' }}>(vinculada al portal)</span>}
              {p.slug && p.is_active && <Link href={`/radar/semillero/${p.slug}`} style={{ color: '#FF4F00', marginLeft: '8px' }}>ver ficha</Link>}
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
