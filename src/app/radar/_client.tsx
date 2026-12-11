'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import type { RadarDeal } from '@/lib/radar'
import { buildSectorColorMap, sectorColor } from './_sector-colors'

const ALL = 'Todos'

export default function RadarDirectoryClient({ deals }: { deals: RadarDeal[] }) {
  const [country, setCountry] = useState(ALL)
  const [sector, setSector] = useState(ALL)
  const [stage, setStage] = useState(ALL)

  const countries = useMemo(
    () => [ALL, ...Array.from(new Set(deals.map((d) => d.countryName))).sort()],
    [deals]
  )
  const sectors = useMemo(
    () => [ALL, ...Array.from(new Set(deals.map((d) => d.sector).filter((s): s is string => !!s))).sort()],
    [deals]
  )
  const stages = useMemo(
    () => [ALL, ...Array.from(new Set(deals.map((d) => d.stage))).sort()],
    [deals]
  )

  const filtered = deals.filter(
    (d) =>
      (country === ALL || d.countryName === country) &&
      (sector === ALL || d.sector === sector) &&
      (stage === ALL || d.stage === stage)
  )

  // Sobre el total, no sobre lo filtrado — así el color de un sector no
  // cambia cuando el usuario aplica un filtro, se mantiene el mismo del
  // gráfico de arriba siempre.
  const colors = useMemo(() => buildSectorColorMap(deals), [deals])

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-10">
        <FilterSelect label="País" value={country} options={countries} onChange={setCountry} />
        <FilterSelect label="Sector" value={sector} options={sectors} onChange={setSector} />
        <FilterSelect label="Etapa" value={stage} options={stages} onChange={setStage} />
      </div>

      {filtered.length === 0 ? (
        <p className="text-[14px] text-[#767676]">Ninguna ronda coincide con esos filtros.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((deal) => {
            const accent = sectorColor(colors, deal.sector)
            return (
              <div
                key={deal.id}
                id={`deal-${deal.id}`}
                className="bg-white p-6 flex flex-col border border-[#DEDEDE] border-t-[3px] transition-shadow hover:shadow-[0_2px_16px_rgba(0,0,0,0.06)]"
                style={{ borderTopColor: accent }}
              >
                <div className="flex items-center gap-3 mb-4">
                  {deal.logoUrl ? (
                    <div className="relative w-11 h-11 shrink-0 border border-[#E0E0E0] bg-[#FAFAFA]">
                      <Image src={deal.logoUrl} alt={deal.startupName} fill className="object-contain p-1.5" sizes="44px" />
                    </div>
                  ) : (
                    <span className="text-[30px] leading-none shrink-0">{deal.flagEmoji || '🚀'}</span>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-serif font-bold text-[18px] leading-tight text-[#111] truncate">
                      {deal.startupName}
                    </h3>
                    <p className="text-[11px] text-[#767676] uppercase tracking-[0.06em]">
                      {deal.flagEmoji} {deal.countryName}
                    </p>
                  </div>
                </div>

                {deal.description && (
                  <p className="text-[13px] text-[#555] leading-relaxed mb-4 line-clamp-3">
                    {deal.description}
                  </p>
                )}

                <div className="mt-auto pt-4 border-t border-[#EFEFEF]">
                  <p className="font-serif text-[22px] font-bold text-[#111] mb-1">{deal.amountLabel}</p>
                  {deal.announcedOn && (
                    <p className="text-[11px] text-[#888] mb-2">
                      <time dateTime={deal.announcedOn}>
                        {new Date(deal.announcedOn + 'T12:00:00').toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </time>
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

                {deal.websiteUrl && (
                  <a
                    href={deal.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 text-[11px] font-bold uppercase tracking-[0.08em] text-[#FF4F00] hover:text-[#D43D00] transition-colors"
                  >
                    Visitar sitio →
                  </a>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (v: string) => void
}) {
  return (
    <label className="flex items-center gap-2 text-[12px] text-[#666]">
      <span className="font-bold uppercase tracking-[0.06em] text-[10px]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border border-[#DEDEDE] bg-white px-3 py-1.5 text-[12px] text-[#111] outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </label>
  )
}
