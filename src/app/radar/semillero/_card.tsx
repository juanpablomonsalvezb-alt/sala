import Image from 'next/image'
import Link from 'next/link'
import { BADGE_LABEL, STAGE_BOTANY, stageLabel, type SemilleroProject } from '@/lib/semillero-shared'
import { StageGlyph, Stamp } from '@/components/semillero/ornaments'

// Etiqueta de herbario: papel kraft con la esquina cortada y un ojal.
// El logo y el nombre llevan al sitio de la startup; "Ver perfil" a su ficha en Nebbuler.
export default function SemilleroCard({ p }: { p: SemilleroProject }) {
  const tag = p.isNew ? 'Nueva' : p.isUpdated ? 'Actualizada' : null
  const place = [p.countryName, p.sector].filter(Boolean).join(' · ')

  const identity = (
    <>
      <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-[#14161A] bg-white">
        {p.logoUrl ? (
          <Image src={p.logoUrl} alt="" fill className="object-contain p-1" sizes="56px" />
        ) : (
          <span className="grid h-full w-full place-items-center font-serif text-[24px] font-bold text-[#14161A]" aria-hidden>
            {p.name.trim().charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      <h3 className="min-w-0 font-serif text-[20px] font-bold leading-tight text-[#14161A] break-words group-hover/id:underline">{p.name}</h3>
    </>
  )

  return (
    <div className="drop-shadow-[0_2px_0_rgba(20,22,26,0.18)]">
      <article
        className="relative flex h-full flex-col bg-[#E9E2D0] px-5 pb-4 pt-8"
        style={{ clipPath: 'polygon(0 0, calc(100% - 30px) 0, 100% 30px, 100% 100%, 0 100%)' }}
      >
        <span className="absolute left-1/2 top-3 h-3 w-3 -translate-x-1/2 rounded-full bg-[#F6F4F1] shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]" aria-hidden />

        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#14161A] pb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B6068]">
          <span className="truncate">{place}</span>
          {tag && <span className="shrink-0 pr-6 text-[#FF4F00]">● {tag}</span>}
        </div>

        {p.websiteUrl ? (
          <a
            href={p.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Sitio de ${p.name} (se abre en otra pestaña)`}
            className="group/id mb-4 flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4F00]"
          >
            {identity}
          </a>
        ) : (
          <div className="group/id mb-4 flex items-center gap-3">{identity}</div>
        )}

        <p className="font-serif text-[14px] italic leading-[1.6] text-[#14161A]">{p.tagline}</p>

        {(p.latestMilestone?.title || p.milestone) && (
          <p className="mt-3 border-l-2 border-[#FF4F00] pl-2.5 text-[12px] leading-snug text-[#5B6068]">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#14161A]">Último hito </span>
            {p.latestMilestone?.title ?? p.milestone}
          </p>
        )}

        {p.badges.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-2.5 px-1">
            {p.badges.slice(0, 3).map((b, i) => <Stamp key={b} tilt={i % 2 ? 2 : -2}>{BADGE_LABEL[b] ?? b}</Stamp>)}
          </div>
        )}

        <div className="h-5" aria-hidden />
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-t border-dotted border-[#14161A] pt-3">
          <div className="flex items-center gap-2.5 min-w-[9.5rem]">
            <StageGlyph stage={p.stage} size={34} className="shrink-0 text-[#FF4F00]" />
            <div>
              <p className="text-[12px] font-bold leading-tight text-[#14161A]">{stageLabel(p.stage)}</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5B6068]">{STAGE_BOTANY[p.stage]}</p>
            </div>
          </div>
          <Link
            href={`/radar/semillero/${p.slug}`}
            className="shrink-0 pb-0.5 text-[12px] font-bold text-[#FF4F00] underline-offset-4 hover:text-[#D43D00] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4F00]"
          >
            Ver perfil en Nebbuler →
          </Link>
        </div>
      </article>
    </div>
  )
}
