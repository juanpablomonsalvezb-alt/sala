'use client'

import { useCallback, useState, useTransition } from 'react'
import Link from 'next/link'
import { createRadarDeal, updateRadarDeal, deleteRadarDeal, setHomeDeals } from './_actions'
import { useFileUpload } from '@/components/use-file-upload'
import { EMPTY_DEAL as EMPTY, toForm, dealError, type AdminDealRow as Deal, type RadarDealInput } from '@/lib/radar-shared'
import DealForm from './_deal-form'

export default function RadarClient({ initialDeals }: { initialDeals: Deal[] }) {
  const [deals, setDeals] = useState(initialDeals)
  const [form, setForm] = useState<RadarDealInput>(EMPTY)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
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
    setForm(toForm(deal))
    setError('')
    setNotice('')
  }

  function save() {
    const invalid = dealError(form, !editingId)
    if (invalid) {
      setError(invalid)
      return
    }
    setError('')
    setNotice('')
    startTransition(async () => {
      const result = editingId
        ? await updateRadarDeal(editingId, form)
        : await createRadarDeal(form)
      const saved = result.deal
      if (!saved) {
        setError(result.error ?? 'No se pudo guardar.')
        return
      }
      setDeals((prev) => editingId ? prev.map((d) => (d.id === saved.id ? saved : d)) : [...prev, saved])
      resetForm()
      if (result.warning) setError(result.warning)
      else setNotice(`Guardada: ${saved.startup_name}.`)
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

  const pinned = deals
    .filter((d) => d.home_position !== null)
    .sort((a, b) => a.home_position! - b.home_position!)
  const pinnedIds = pinned.map((d) => d.id)
  // Cupos libres (o de elegidas ocultas): se completan según el orden.
  const fillers = deals
    .filter((d) => d.is_active && d.home_position === null)
    .sort((a, b) => a.sort_order - b.sort_order)
    .slice(0, Math.max(0, 4 - pinned.filter((d) => d.is_active).length))

  function saveHome(ids: string[]) {
    setError('')
    startTransition(async () => {
      const result = await setHomeDeals(ids)
      if (result.error) {
        setError(result.error)
        return
      }
      setDeals((prev) => prev.map((d) => ({ ...d, home_position: ids.indexOf(d.id) + 1 || null })))
    })
  }

  function move(index: number, dir: 1 | -1) {
    const ids = [...pinnedIds]
    ;[ids[index], ids[index + dir]] = [ids[index + dir], ids[index]]
    saveHome(ids)
  }

  const smallButton = { fontSize: '12px', color: '#666', background: 'none', border: 'none', cursor: 'pointer' } as const

  return (
    <main className="flex-1 overflow-y-auto" style={{ maxWidth: '760px', width: '100%', margin: '0 auto', padding: '48px 24px', fontFamily: 'var(--font-sans, sans-serif)' }}>
      <Link href="/dashboard" style={{ fontSize: '13px', color: '#666', textDecoration: 'none' }}>
        ← Dashboard
      </Link>

      <h1 style={{ fontFamily: "'Libre Baskerville', Georgia, serif", fontSize: '32px', fontWeight: 700, margin: '20px 0 8px' }}>
        Radar de funding
      </h1>
      <p style={{ fontSize: '13px', color: '#666', marginBottom: '32px' }}>
        En la grilla de la home se ven 4: las que elijas con ☆ y, si quedan cupos, las siguientes según el orden. Todas las que marques "Visible" aparecen
        además en el directorio público{' '}
        <Link href="/radar" style={{ color: '#FF4F00' }}>/radar</Link>.
        Para proyectos que aún no levantan ronda, usa el{' '}
        <Link href="/dashboard/semillero" style={{ color: '#FF4F00' }}>Semillero</Link>.
      </p>

      <div style={{ border: '1px solid #121212', padding: '20px', marginBottom: '32px' }}>
        <p style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#666', marginBottom: '12px' }}>
          En portada ({pinned.length} de 4 elegidas)
        </p>
        {pinned.map((deal, i) => (
          <div key={deal.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '6px 0' }}>
            <span style={{ fontSize: '13px', color: '#121212' }}>
              {i + 1}. {deal.flag_emoji} <strong>{deal.startup_name}</strong> · {deal.amount_label}
              {!deal.is_active && <span style={{ color: '#FF4F00', marginLeft: '8px' }}>(oculta: no se ve)</span>}
            </span>
            <span style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
              <button aria-label="Subir" onClick={() => move(i, -1)} disabled={isPending || i === 0} style={{ ...smallButton, opacity: i === 0 ? 0.3 : 1 }}>↑</button>
              <button aria-label="Bajar" onClick={() => move(i, 1)} disabled={isPending || i === pinned.length - 1} style={{ ...smallButton, opacity: i === pinned.length - 1 ? 0.3 : 1 }}>↓</button>
              <button onClick={() => saveHome(pinnedIds.filter((id) => id !== deal.id))} disabled={isPending} style={smallButton}>Quitar</button>
            </span>
          </div>
        ))}
        {fillers.map((deal) => (
          <p key={deal.id} style={{ fontSize: '13px', color: '#999', padding: '6px 0' }}>
            {deal.flag_emoji} {deal.startup_name} · {deal.amount_label} (automática, por orden)
          </p>
        ))}
        {pinned.length === 0 && fillers.length === 0 && (
          <p style={{ fontSize: '13px', color: '#999' }}>No hay rondas visibles todavía.</p>
        )}
      </div>

      <DealForm
        form={form}
        setForm={setForm}
        editingId={editingId}
        others={deals.map((d) => ({ id: d.id, startupName: d.startup_name, announcedOn: d.announced_on || null }))}
        logoInput={logoInput}
        openLogo={openLogo}
        uploadingLogo={uploadingLogo}
        isPending={isPending}
        error={error}
        notice={notice}
        onSave={save}
        onCancel={resetForm}
        onPaste={() => { setError(''); setNotice('') }}
      />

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
              {deal.announced_on && <span style={{ color: '#999' }}> · {deal.announced_on.split('-').reverse().join('/')}</span>}
              {deal.sector && <span style={{ color: '#999' }}> · {deal.sector}</span>}
              {!deal.is_active && <span style={{ color: '#999', marginLeft: '8px' }}>(oculto)</span>}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {deal.home_position !== null ? (
                <button onClick={() => saveHome(pinnedIds.filter((id) => id !== deal.id))} disabled={isPending} style={{ ...smallButton, color: '#FF4F00' }}>
                  ★ En portada
                </button>
              ) : deal.is_active && (
                <button
                  onClick={() => saveHome([...pinnedIds, deal.id])}
                  disabled={isPending || pinned.length >= 4}
                  title={pinned.length >= 4 ? 'Ya hay 4 elegidas: quita una primero' : undefined}
                  style={{ ...smallButton, opacity: pinned.length >= 4 ? 0.4 : 1, cursor: pinned.length >= 4 ? 'not-allowed' : 'pointer' }}
                >
                  ☆ Poner en portada
                </button>
              )}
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
