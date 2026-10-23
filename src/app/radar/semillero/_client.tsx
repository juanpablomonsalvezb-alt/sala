'use client'

import { useMemo, useState } from 'react'
import { SEMILLERO_STAGES, type SemilleroProject } from '@/lib/semillero-shared'
import SemilleroCard from './_card'

const ALL = 'Todos'

export default function SemilleroClient({ projects }: { projects: SemilleroProject[] }) {
  const [country, setCountry] = useState(ALL)
  const [sector, setSector] = useState(ALL)
  const [stage, setStage] = useState(ALL)

  const countries = useMemo(() => [ALL, ...Array.from(new Set(projects.map((p) => p.countryName))).sort()], [projects])
  const sectors = useMemo(
    () => [ALL, ...Array.from(new Set(projects.map((p) => p.sector).filter((s): s is string => !!s))).sort()],
    [projects]
  )

  const filtered = projects.filter(
    (p) =>
      (country === ALL || p.countryName === country) &&
      (sector === ALL || p.sector === sector) &&
      (stage === ALL || p.stage === stage)
  )

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-10">
        <Select label="País" value={country} options={countries.map((c) => ({ value: c, label: c }))} onChange={setCountry} />
        <Select label="Sector" value={sector} options={sectors.map((s) => ({ value: s, label: s }))} onChange={setSector} />
        <Select
          label="Etapa"
          value={stage}
          options={[{ value: ALL, label: ALL }, ...SEMILLERO_STAGES]}
          onChange={setStage}
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-[14px] text-[#767676]">Ningún proyecto coincide con esos filtros.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#DEDEDE]">
          {filtered.map((p) => <SemilleroCard key={p.id} p={p} />)}
        </div>
      )}
    </div>
  )
}

function Select({ label, value, options, onChange }: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (v: string) => void
}) {
  return (
    <label className="flex items-center gap-2 text-[12px] text-[#666]">
      <span className="font-bold uppercase tracking-[0.06em] text-[10px]">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="border border-[#DEDEDE] bg-white px-3 py-1.5 text-[12px] text-[#111] outline-none">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  )
}
