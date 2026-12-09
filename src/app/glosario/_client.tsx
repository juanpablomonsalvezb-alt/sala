'use client'

import { useMemo, useState } from 'react'
import { GLOSSARY, GLOSSARY_CATEGORIES, slugifyTerm, type GlossaryCategory } from '@/lib/glossary'

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export default function GlossaryClient() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<GlossaryCategory | 'Todas'>('Todas')

  const sorted = useMemo(
    () => [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term, 'es')),
    [],
  )

  const filtered = useMemo(() => {
    const nq = norm(q.trim())
    return sorted.filter(
      (t) =>
        (cat === 'Todas' || t.category === cat) &&
        (!nq || norm(`${t.term} ${t.alt ?? ''} ${t.def}`).includes(nq)),
    )
  }, [sorted, q, cat])

  const letters = useMemo(() => {
    const map = new Map<string, typeof filtered>()
    for (const t of filtered) {
      const l = norm(t.term[0]).toUpperCase()
      const key = /[A-Z]/.test(l) ? l : '#'
      map.set(key, [...(map.get(key) ?? []), t])
    }
    return [...map.entries()]
  }, [filtered])

  const known = useMemo(() => new Set(GLOSSARY.map((t) => t.term)), [])

  return (
    <div>
      <div className="flex flex-col gap-4 mb-8">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar un término: runway, SAFE, churn…"
          aria-label="Buscar en el glosario"
          className="w-full border border-[#111] bg-white px-4 py-3 text-[14px] outline-none focus:border-[#FF4F00]"
        />
        <div className="flex flex-wrap gap-2">
          {(['Todas', ...GLOSSARY_CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              aria-pressed={cat === c}
              className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.06em] border transition-colors ${
                cat === c
                  ? 'bg-[#111] text-white border-[#111]'
                  : 'bg-white text-[#444] border-[#CFCAC3] hover:border-[#111]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="text-[12px] text-[#767676]" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'término' : 'términos'}
        </p>
      </div>

      {letters.length > 1 && (
        <nav aria-label="Índice alfabético" className="flex flex-wrap gap-1 mb-10">
          {letters.map(([l]) => (
            <a
              key={l}
              href={`#letra-${l}`}
              className="w-8 h-8 grid place-items-center border border-[#CFCAC3] bg-white text-[12px] font-bold hover:bg-[#111] hover:text-white"
            >
              {l}
            </a>
          ))}
        </nav>
      )}

      {filtered.length === 0 && (
        <p className="text-[14px] text-[#767676]">
          No encontramos ese término. Escríbenos a través de la página de contacto y lo sumamos.
        </p>
      )}

      {letters.map(([l, items]) => (
        <section key={l} id={`letra-${l}`} className="mb-12 scroll-mt-24">
          <h2 className="font-serif font-bold text-[32px] text-[#FF4F00] border-b border-[#111] pb-2 mb-2">{l}</h2>
          <dl>
            {items.map((t) => (
              <div key={t.term} id={slugifyTerm(t.term)} className="py-5 border-b border-[#E4E0DA] scroll-mt-24">
                <dt className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <a href={`#${slugifyTerm(t.term)}`} className="font-serif font-bold text-[20px] text-[#111] hover:text-[#FF4F00]">
                    {t.term}
                  </a>
                  {t.alt && <span className="text-[12px] italic text-[#767676]">{t.alt}</span>}
                  <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#767676] border border-[#CFCAC3] px-1.5 py-0.5">
                    {t.category}
                  </span>
                </dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-[#333] max-w-2xl">
                  {t.def}
                  {t.related && t.related.length > 0 && (
                    <span className="block mt-2 text-[12px] text-[#767676]">
                      Ver también:{' '}
                      {t.related
                        .filter((r) => known.has(r))
                        .map((r, i) => (
                          <span key={r}>
                            {i > 0 && ', '}
                            <a
                              href={`#${slugifyTerm(r)}`}
                              onClick={() => {
                                setQ('')
                                setCat('Todas')
                              }}
                              className="underline hover:text-[#FF4F00]"
                            >
                              {r}
                            </a>
                          </span>
                        ))}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
