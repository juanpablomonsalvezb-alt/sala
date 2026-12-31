'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import type { RadarDeal } from '@/lib/radar'
import { formatUsd } from '@/lib/radar-shared'

const longDate = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })

const pct = (n: number) => `${n.toLocaleString('es-CL')}%`

// La fuente no cuenta: sola no justifica abrir un detalle.
export function hasDetail(d: RadarDeal) {
  return !!(d.coInvestors.length || d.postValuationUsd || d.stakeSoldPct !== null ||
    d.foundersStakePct !== null || d.useOfFunds || d.columnUrl)
}

const linkButton = 'text-[11px] font-bold uppercase tracking-[0.08em] text-[#B83800] hover:text-[#111] transition-colors py-2 cursor-pointer'

export default function DealCard({ deal, accent }: { deal: RadarDeal; accent: string }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)
  const panelId = `detalle-${deal.id}`

  // El foco entra al abrir y vuelve al botón al cerrar.
  useEffect(() => {
    if (open) close.current?.focus()
    else if (wasOpen.current) toggle.current?.focus()
    wasOpen.current = open
  }, [open])

  const figures = [
    deal.postValuationUsd && ['Valorización tras la ronda', formatUsd(deal.postValuationUsd)],
    deal.stakeSoldPct !== null && ['Participación vendida', pct(deal.stakeSoldPct)],
    deal.foundersStakePct !== null && ['Conservan los fundadores', pct(deal.foundersStakePct)],
  ].filter(Boolean) as [string, string][]

  return (
    <article
      id={`deal-${deal.id}`}
      className="relative bg-white border border-[#DEDEDE] border-t-[3px] transition-shadow hover:shadow-[0_2px_16px_rgba(0,0,0,0.06)]"
      style={{ borderTopColor: accent }}
      onKeyDown={(e) => { if (e.key === 'Escape' && open) setOpen(false) }}
    >
      <div className="p-6 flex flex-col h-full" inert={open}>
        <div className="flex items-center gap-3 mb-4">
          {deal.logoUrl ? (
            <div className="relative w-11 h-11 shrink-0 border border-[#E0E0E0] bg-[#FAFAFA]">
              <Image src={deal.logoUrl} alt={deal.startupName} fill className="object-contain p-1.5" sizes="44px" />
            </div>
          ) : (
            <span className="text-[30px] leading-none shrink-0">{deal.flagEmoji || '🚀'}</span>
          )}
          <div className="min-w-0">
            <h3 className="font-serif font-bold text-[18px] leading-tight text-[#111] truncate">{deal.startupName}</h3>
            <p className="text-[11px] text-[#767676] uppercase tracking-[0.06em]">
              {deal.flagEmoji} {deal.countryName}
            </p>
          </div>
        </div>

        {deal.description && (
          <p className="text-[13px] text-[#555] leading-relaxed mb-4 line-clamp-3">{deal.description}</p>
        )}
        {deal.leadInvestor && (
          <p className="text-[12px] text-[#111] mb-4">
            <span className="text-[#767676]">Lidera:</span> <strong>{deal.leadInvestor}</strong>
          </p>
        )}

        <div className="mt-auto pt-4 border-t border-[#EFEFEF]">
          <p className="font-serif text-[22px] font-bold text-[#111] mb-1">{deal.amountLabel}</p>
          {deal.announcedOn && (
            <p className="text-[11px] text-[#767676] mb-2">
              <time dateTime={deal.announcedOn}>{longDate(deal.announcedOn)}</time>
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#FF4F00] bg-[#FFF0E8] px-2 py-0.5">
              {deal.stage}
            </span>
            {deal.sector && (
              <span
                className="text-[10px] font-bold uppercase tracking-[0.06em] px-2 py-0.5"
                style={{ color: accent, background: `${accent}1A`, border: `1px solid ${accent}4D` }}
              >
                {deal.sector}
              </span>
            )}
          </div>
        </div>

        {(hasDetail(deal) || deal.websiteUrl) && (
          <div className="mt-2 flex flex-wrap gap-x-6">
            {hasDetail(deal) && (
              <button ref={toggle} type="button" className={linkButton} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(true)}>
                Ver detalle
              </button>
            )}
            {deal.websiteUrl && (
              <a href={deal.websiteUrl} target="_blank" rel="noopener noreferrer" className={linkButton}>
                Visitar sitio →
              </a>
            )}
          </div>
        )}
      </div>

      {/* Se abre sobre la propia tarjeta: su tamaño no cambia y las vecinas no se mueven. */}
      {open && (
        <div id={panelId} role="region" aria-label={`Detalle de la ronda de ${deal.startupName}`} className="absolute inset-0 flex flex-col bg-white">
          <div className="flex items-center justify-between gap-3 px-6 py-2 border-b border-[#EFEFEF]">
            <p className="font-serif font-bold text-[16px] text-[#111] truncate">{deal.startupName}</p>
            <button ref={close} type="button" className={linkButton} onClick={() => setOpen(false)}>Cerrar ✕</button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 py-3" tabIndex={0}>
            {figures.length > 0 && (
              <dl className="flex flex-wrap gap-x-6 gap-y-2 mb-3">
                {figures.map(([label, value]) => (
                  <div key={label} className="flex flex-col-reverse gap-1 min-w-[90px] flex-1">
                    <dt className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#767676] leading-snug">{label}</dt>
                    <dd className="font-serif text-[20px] font-bold text-[#111] leading-none">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <dl className="flex flex-col gap-2 text-[13px] leading-relaxed text-[#333]">
              {deal.useOfFunds && <Row label="Para qué">{deal.useOfFunds}</Row>}
              {deal.coInvestors.length > 0 && <Row label="También invierten">{deal.coInvestors.join(', ')}</Row>}
              {deal.sourceUrl && (
                <Row label="Fuente">
                  <a href={deal.sourceUrl} target="_blank" rel="noopener noreferrer" title={deal.sourceTitle ?? undefined} className="underline hover:text-[#B83800] break-words">
                    {deal.sourceOutlet || deal.sourceTitle || new URL(deal.sourceUrl).hostname}
                  </a>
                  {deal.sourceDate && <>, <time dateTime={deal.sourceDate}>{longDate(deal.sourceDate)}</time></>}
                </Row>
              )}
            </dl>
            {deal.columnUrl && (
              <a href={deal.columnUrl} className={`${linkButton} inline-block mt-1`}>Leer la columna →</a>
            )}
          </div>
        </div>
      )}
    </article>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#767676]">{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}
