import Image from 'next/image'
import Link from 'next/link'
import { BADGE_LABEL, STAGE_BOTANY, stageLabel, type SemilleroProject } from '@/lib/semillero-shared'
import { StageGlyph, Stamp, catalogLabel } from '@/components/semillero/ornaments'

// Ficha de catálogo: número, logo, qué hace, etapa dibujada y sellos.
export default function SemilleroCard({ p }: { p: SemilleroProject }) {
  const badges = p.badges.slice(0, 2)
  const tag = p.isNew ? 'Nueva' : p.isUpdated ? 'Actualizada' : null
  return (
    <Link
      href={`/radar/semillero/${p.slug}`}
      className="group flex flex-col border border-[#14161A] bg-[#FBF9F4] shadow-[4px_4px_0_#14161A] transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#14161A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4F00]"
    >
      <div className="flex items-center justify-between px-4 pt-3 pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B6068]">
        <span>Ficha {catalogLabel(p.number)}</span>
        {tag && <span className="text-[#FF4F00]">● {tag}</span>}
      </div>
      <div className="mx-4 border-t border-dashed border-[#14161A]/40" />

      <div className="flex flex-1 flex-col gap-3 px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-[#14161A] bg-white">
            {p.logoUrl ? (
              <Image src={p.logoUrl} alt={`Logo de ${p.name}`} fill className="object-contain p-1" sizes="56px" />
            ) : (
              <span className="grid h-full w-full place-items-center font-serif text-[24px] font-bold text-[#14161A]" aria-hidden>
                {p.name.trim().charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-serif text-[19px] font-bold leading-tight text-[#14161A] break-words">{p.name}</h3>
            <p className="mt-1 text-[12px] text-[#5B6068]">
              {[p.countryName, p.sector].filter(Boolean).join(' · ')}
            </p>
          </div>
        </div>
        <p className="line-clamp-3 text-[14px] leading-[1.55] text-[#2A2D33]">{p.tagline}</p>
        {(p.latestMilestone?.title || p.milestone) && (
          <p className="border-l-2 border-[#FF4F00] pl-2.5 text-[12px] leading-snug text-[#5B6068]">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#14161A]">Último hito </span>
            {p.latestMilestone?.title ?? p.milestone}
          </p>
        )}
      </div>

      <div className="mx-4 border-t border-dashed border-[#14161A]/40" />
      <div className="flex items-center gap-3 px-4 py-3">
        <StageGlyph stage={p.stage} size={34} className="shrink-0 text-[#FF4F00]" />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold leading-tight text-[#14161A]">{stageLabel(p.stage)}</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5B6068]">{STAGE_BOTANY[p.stage]}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          {badges.map((b, i) => <Stamp key={b} tilt={i % 2 ? 2 : -2}>{BADGE_LABEL[b] ?? b}</Stamp>)}
        </div>
      </div>
    </Link>
  )
}
