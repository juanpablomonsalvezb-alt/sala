'use client'

import { useMemo, useState } from 'react'
import { SEMILLERO_STAGES, STAGE_BOTANY, type SemilleroProject, type SemilleroStage } from '@/lib/semillero-shared'
import { StageGlyph } from '@/components/semillero/ornaments'
import SemilleroCard from './_card'

const ALL = 'Todos'

export default function SemilleroClient({ projects }: { projects: SemilleroProject[] }) {
  const [country, setCountry] = useState(ALL)
  const [sector, setSector] = useState(ALL)
  const [stage, setStage] = useState<SemilleroStage | typeof ALL>(ALL)

  const countries = useMemo(() => [ALL, ...Array.from(new Set(projects.map((p) => p.countryName))).sort()], [projects])
  const sectors = useMemo(
    () => [ALL, ...Array.from(new Set(projects.map((p) => p.sector).filter((s): s is string => !!s))).sort()],
    [projects]
  )
  const countBy = (s: SemilleroStage) => projects.filter((p) => p.stage === s).length

  const filtered = projects.filter(
    (p) =>
      (country === ALL || p.countryName === country) &&
      (sector === ALL || p.sector === sector) &&
      (stage === ALL || p.stage === stage)
  )

  return (
    <div>
      {/* Etapas: la escalera de crecimiento hace de filtro. */}
      <div role="group" aria-label="Filtrar por etapa" className="mb-6 grid grid-cols-2 gap-px border border-[#14161A] bg-[#14161A] sm:grid-cols-5">
        <StageButton active={stage === ALL} onClick={() => setStage(ALL)} label="Todas" sub={`${projects.length} fichas`} />
        {SEMILLERO_STAGES.map((s) => (
          <StageButton
            key={s.value}
            active={stage === s.value}
            onClick={() => setStage(s.value)}
            glyph={<StageGlyph stage={s.value} size={30} />}
            label={s.label}
            sub={`${STAGE_BOTANY[s.value]} · ${countBy(s.value)}`}
            disabled={countBy(s.value) === 0}
          />
        ))}
      </div>

      <div className="mb-10 flex flex-wrap gap-3">
        <Select label="País" value={country} options={countries} onChange={setCountry} />
        <Select label="Sector" value={sector} options={sectors} onChange={setSector} />
      </div>

      {filtered.length === 0 ? (
        <p className="text-[14px] text-[#5B6068]">Ningún proyecto coincide con esos filtros.</p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => <SemilleroCard key={p.id} p={p} />)}
        </div>
      )}
    </div>
  )
}

function StageButton({ active, onClick, glyph, label, sub, disabled }: {
  active: boolean; onClick: () => void; glyph?: React.ReactNode; label: string; sub: string; disabled?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`flex items-center gap-3 px-4 py-3 text-left transition-colors disabled:opacity-40 ${
        active ? 'bg-[#14161A] text-[#FBF9F4]' : 'bg-[#FBF9F4] text-[#14161A] hover:bg-[#F1EBDC]'
      }`}
    >
      {glyph && <span className={active ? 'text-[#FF4F00]' : 'text-[#FF4F00]'}>{glyph}</span>}
      <span className="min-w-0">
        <span className="block text-[13px] font-bold leading-tight">{label}</span>
        <span className="block font-mono text-[10px] uppercase tracking-[0.1em] opacity-70">{sub}</span>
      </span>
    </button>
  )
}

function Select({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void
}) {
  return (
    <label className="flex items-center gap-2 text-[12px] text-[#5B6068]">
      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border border-[#14161A] bg-[#FBF9F4] px-3 py-1.5 text-[12px] text-[#14161A] outline-none focus-visible:outline-2 focus-visible:outline-[#FF4F00]"
      >
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  )
}
