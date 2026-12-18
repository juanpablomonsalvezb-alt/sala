'use client'

import { useEffect, useMemo, useState, useTransition } from 'react'
import { countRecipients, previewEdition, sendReal, sendTest } from './_actions'
import type { NewsletterItem } from '@/lib/newsletter-template'

type Candidate = { item: NewsletterItem; isNew: boolean; date: string }
type Edition = { number: number; subject: string; status: string; sent_at: string | null; recipients_count: number }

const TYPES = ['columna', 'radar', 'semillero'] as const
const GROUP_LABEL = { columna: 'Columnas', radar: 'Radar', semillero: 'Semillero' } as const
const TYPE_LABEL = { columna: 'Columna', radar: 'Radar', semillero: 'Semillero' } as const
const key = (i: NewsletterItem) => `${i.type}:${i.id}`
// Cantidad sugerida por sección: las más recientes quedan preseleccionadas.
const MIN_COLUMNS = 3 // debe coincidir con MIN_COLUMNS en src/lib/newsletter.ts
const SUGGESTED = { columna: 5, radar: 3, semillero: 3 } as const
const input = 'border border-[#DEDEDE] px-2 py-1.5 text-[13px] w-full bg-white'
const btn = 'border border-[#121212] px-3 py-1.5 text-[13px] hover:bg-[#121212] hover:text-white disabled:opacity-50'

export default function BoletinClient({
  since,
  nextNumber,
  candidates,
  editions,
}: {
  since: string | null
  nextNumber: number
  candidates: Candidate[]
  editions: Edition[]
}) {
  const [selected, setSelected] = useState<NewsletterItem[]>(() =>
    (['columna', 'radar', 'semillero'] as const).flatMap((t) =>
      candidates.filter((c) => c.isNew && c.item.type === t).slice(0, SUGGESTED[t]).map((c) => c.item)
    )
  )
  const [number, setNumber] = useState(nextNumber)
  const [subject, setSubject] = useState(`Boletín de Nebbuler #${nextNumber}`)
  const [preheader, setPreheader] = useState('')
  const [intro, setIntro] = useState('')
  const [sponsorName, setSponsorName] = useState('')
  const [sponsorUrl, setSponsorUrl] = useState('')
  const [sponsorText, setSponsorText] = useState('')
  const [sponsorLogoUrl, setSponsorLogoUrl] = useState('')
  const [html, setHtml] = useState('')
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)
  const [pending, start] = useTransition()
  const [confirm, setConfirm] = useState<number | null>(null)

  const available = useMemo(() => {
    const chosen = new Set(selected.map(key))
    return candidates.filter((c) => !chosen.has(key(c.item)))
  }, [candidates, selected])

  const payload = useMemo(
    () => ({
      number, subject, preheader, intro, items: selected,
      sponsor: sponsorName.trim() ? { name: sponsorName, url: sponsorUrl, text: sponsorText, logoUrl: sponsorLogoUrl.trim() || undefined } : null,
    }),
    [number, subject, preheader, intro, selected, sponsorName, sponsorUrl, sponsorText, sponsorLogoUrl]
  )

  // Vista previa: se vuelve a renderizar en el servidor cuando cambia algo.
  useEffect(() => {
    const t = setTimeout(() => {
      previewEdition(payload).then((r) => r.html && setHtml(r.html)).catch(() => {})
    }, 500)
    return () => clearTimeout(t)
  }, [payload])

  // Sube o baja dentro de su propia sección (columnas con columnas, etc.).
  const move = (i: number, d: -1 | 1, type: NewsletterItem['type']) =>
    setSelected((s) => {
      let j = i + d
      while (j >= 0 && j < s.length && s[j].type !== type) j += d
      if (j < 0 || j >= s.length) return s
      const c = [...s]
      ;[c[i], c[j]] = [c[j], c[i]]
      return c
    })
  const setBlurb = (i: number, v: string) => setSelected((s) => s.map((it, k) => (k === i ? { ...it, blurb: v.slice(0, 160) } : it)))

  const columnCount = selected.filter((i) => i.type === 'columna').length
  const missingColumns = columnCount < MIN_COLUMNS

  function runTest() {
    setMsg(null)
    start(async () => {
      const r = await sendTest(payload)
      setMsg(r.error ? { text: r.error, ok: false } : { text: 'Prueba enviada a tu correo. Revisa la bandeja y el spam.', ok: true })
    })
  }
  function askConfirm() {
    setMsg(null)
    start(async () => {
      const r = await countRecipients()
      setConfirm(r.recipients ?? 0)
    })
  }
  function runReal() {
    const count = confirm ?? 0
    setConfirm(null)
    start(async () => {
      const r = await sendReal(payload, count)
      setMsg(r.error ? { text: r.error, ok: false } : { text: `Edición ${number} enviada a ${r.recipients} suscriptores.`, ok: true })
    })
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start">
      <div className="flex flex-col gap-6">
        <p className="text-[12px] text-[#666]">
          {since ? `Contenido nuevo desde el último envío (${new Date(since).toLocaleDateString('es-CL')}).` : 'Aún no hay envíos: se muestra lo más reciente.'}
        </p>

        <section className="grid gap-3 sm:grid-cols-[100px_1fr]">
          <label className="text-[12px] text-[#666]">Edición
            <input type="number" min={1} value={number} onChange={(e) => setNumber(Number(e.target.value))} className={input} />
          </label>
          <label className="text-[12px] text-[#666]">Asunto
            <input value={subject} maxLength={200} onChange={(e) => setSubject(e.target.value)} className={input} />
          </label>
          <label className="text-[12px] text-[#666] sm:col-span-2">Preheader (texto que se ve junto al asunto)
            <input value={preheader} maxLength={200} onChange={(e) => setPreheader(e.target.value)} className={input} />
          </label>
          <label className="text-[12px] text-[#666] sm:col-span-2">Intro (2 o 3 líneas)
            <textarea value={intro} maxLength={1200} rows={4} onChange={(e) => setIntro(e.target.value)} className={input} />
          </label>
        </section>

        <section>
          <h2 className="font-bold text-[15px] mb-1">Incluidos ({selected.length})</h2>
          <p className="text-[12px] mb-2">
            {(['columna', 'radar', 'semillero'] as const).map((t) => {
              const n = selected.filter((i) => i.type === t).length
              return (
                <span key={t} className={`mr-3 ${n > SUGGESTED[t] ? 'text-[#B54708] font-bold' : 'text-[#666]'}`}>
                  {TYPE_LABEL[t]}: {n} (sugerido hasta {SUGGESTED[t]})
                </span>
              )
            })}
          </p>
          {selected.length === 0 && <p className="text-[13px] text-[#666]">Agrega ítems desde la lista de abajo.</p>}
          {TYPES.map((t) => {
            const rows = selected.map((it, i) => ({ it, i })).filter(({ it }) => it.type === t)
            if (rows.length === 0) return null
            return (
              <div key={t} className="mt-6 first:mt-0">
                <h3 className="mb-2 border-b border-[#DEDEDE] pb-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#E8521A]">{GROUP_LABEL[t]}</h3>
                <ul className="flex flex-col gap-2">
                  {rows.map(({ it, i }) => (
                    <li key={key(it)} className="border border-[#DEDEDE] bg-white p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <input type="checkbox" checked onChange={() => setSelected((s) => s.filter((x) => key(x) !== key(it)))} aria-label={`Quitar ${it.title}`} />
                        <b className="text-[13px] flex-1 truncate">{it.title}</b>
                        <button type="button" className={btn} onClick={() => move(i, -1, t)} aria-label="Subir">↑</button>
                        <button type="button" className={btn} onClick={() => move(i, 1, t)} aria-label="Bajar">↓</button>
                      </div>
                      <textarea value={it.blurb} rows={2} maxLength={160} onChange={(e) => setBlurb(i, e.target.value)} className={input} />
                      <span className="text-[11px] text-[#888]">{it.blurb.length}/160</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </section>

        <section>
          <h2 className="font-bold text-[15px] mb-2">Disponibles ({available.length})</h2>
          {TYPES.map((t) => {
            const rows = available.filter((c) => c.item.type === t)
            if (rows.length === 0) return null
            return (
              <div key={t} className="mt-6 first:mt-0">
                <h3 className="mb-2 border-b border-[#DEDEDE] pb-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#E8521A]">{GROUP_LABEL[t]}</h3>
                <ul className="flex flex-col gap-1.5">
                  {rows.map((c) => (
                    <li key={key(c.item)} className="flex items-center gap-2 text-[13px]">
                      <input type="checkbox" checked={false} onChange={() => setSelected((s) => [...s, c.item])} aria-label={`Agregar ${c.item.title}`} />
                      <span className="flex-1 truncate">{c.item.title}</span>
                      <span className="text-[11px] text-[#888]">{c.isNew ? 'Nuevo' : new Date(c.date).toLocaleDateString('es-CL')}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </section>

        <section className="grid gap-3">
          <h2 className="font-bold text-[15px]">Patrocinador (opcional, "Presentado por")</h2>
          <input placeholder="Nombre" value={sponsorName} maxLength={80} onChange={(e) => setSponsorName(e.target.value)} className={input} />
          <input placeholder="https://enlace" value={sponsorUrl} onChange={(e) => setSponsorUrl(e.target.value)} className={input} />
          <input placeholder="Texto corto" value={sponsorText} maxLength={200} onChange={(e) => setSponsorText(e.target.value)} className={input} />
          <input placeholder="https://logo-del-patrocinador.png (opcional)" value={sponsorLogoUrl} onChange={(e) => setSponsorLogoUrl(e.target.value)} className={input} />
        </section>

        {editions.length > 0 && (
          <section>
            <h2 className="font-bold text-[15px] mb-2">Ediciones anteriores</h2>
            <ul className="text-[13px] text-[#444]">
              {editions.map((e) => (
                <li key={e.number}>#{e.number} · {e.subject} · {e.status === 'sent' ? `enviada a ${e.recipients_count}` : e.status}</li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="flex flex-col gap-3 lg:sticky lg:top-4">
        <iframe title="Vista previa del boletín" srcDoc={html} sandbox="" className="w-full h-[640px] border border-[#DEDEDE] bg-[#0D0D0D]" />
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={btn} onClick={runTest} disabled={pending || !subject.trim()}>Enviarme prueba</button>
          <button type="button" className="border border-[#E8521A] bg-[#E8521A] px-3 py-1.5 text-[13px] text-white disabled:opacity-50" onClick={askConfirm} disabled={pending || missingColumns || !subject.trim()}>
            Enviar a suscriptores
          </button>
        </div>
        {missingColumns && (
          <p className="text-[12px] text-[#B54708]">Faltan {MIN_COLUMNS - columnCount} columna(s): cada edición lleva al menos {MIN_COLUMNS}. Radar y Semillero son opcionales.</p>
        )}
        {msg && <p role={msg.ok ? 'status' : 'alert'} className={`text-[13px] ${msg.ok ? 'text-[#0E7A55]' : 'text-[#B42318]'}`}>{msg.text}</p>}
      </div>

      {confirm !== null && (
        <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-md bg-white p-6">
            <h2 id="confirm-title" className="font-serif text-[20px] font-bold mb-3">Confirmar envío</h2>
            <p className="text-[14px] mb-1">Asunto: <b>{subject}</b></p>
            <p className="text-[14px] mb-4">Se enviará la edición {number} a <b>{confirm}</b> suscriptores activos. No se puede deshacer.</p>
            <div className="flex justify-end gap-2">
              <button type="button" className={btn} onClick={() => setConfirm(null)}>Cancelar</button>
              <button type="button" className="border border-[#E8521A] bg-[#E8521A] px-3 py-1.5 text-[13px] text-white disabled:opacity-50" onClick={runReal} disabled={confirm === 0}>
                Enviar ahora
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
