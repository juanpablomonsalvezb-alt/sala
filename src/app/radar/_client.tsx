'use client'

import { useMemo, useState } from 'react'
import type { RadarDeal } from '@/lib/radar'
import { buildSectorColorMap, sectorColor } from './_sector-colors'
import DealCard from './_deal-card'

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
          {filtered.map((deal) => (
            <DealCard key={deal.id} deal={deal} accent={sectorColor(colors, deal.sector)} />
          ))}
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
