import Image from 'next/image'
import Link from 'next/link'
import { BADGE_LABEL, STAGE_BOTANY, stageLabel, type SemilleroProject } from '@/lib/semillero-shared'
import { StageGlyph, Stamp, WebsitePreview } from '@/components/semillero/ornaments'

// Etiqueta de herbario: papel kraft con la esquina cortada y un ojal.
// El logo y el nombre llevan al sitio de la startup; "Ver perfil" a su ficha en Nebbuler.
export default function SemilleroCard({ p }: { p: SemilleroProject }) {
  const tag = p.isNew ? 'Nueva' : p.isUpdated ? 'Actualizada' : null

  const identity = (
    <>
      <div className="relative h-10 w-10 shrink-0 overflow-hidden border border-[#14161A] bg-white">
        {p.logoUrl ? (
          <Image src={p.logoUrl} alt="" fill className="object-contain p-1" sizes="40px" />
        ) : (
          <span className="grid h-full w-full place-items-center font-serif text-[18px] font-bold text-[#14161A]" aria-hidden>
            {p.name.trim().charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      <h3 className="min-w-0 font-serif text-[17px] font-bold leading-tight text-[#14161A] break-words group-hover/id:underline">{p.name}</h3>
    </>
  )

  return (
    <div className="drop-shadow-[0_2px_0_rgba(20,22,26,0.18)]">
      <article
        className="relative flex h-full flex-col bg-[#E9E2D0] px-5 pb-4 pt-8"
        style={{ clipPath: 'polygon(0 0, calc(100% - 30px) 0, 100% 30px, 100% 100%, 0 100%)' }}
      >
        <span className="absolute left-1/2 top-3 h-3 w-3 -translate-x-1/2 rounded-full bg-[#F6F4F1] shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]" aria-hidden />

        <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-[#14161A] pb-1.5 text-[12px] font-bold">
          <span className="flex min-w-0 items-center gap-1.5 truncate">
            <svg aria-hidden="true" width="11" height="13" viewBox="0 0 12 14" className="shrink-0">
              <path d="M6 0C2.9 0 .8 2.3.8 5c0 3.6 5.2 9 5.2 9s5.2-5.4 5.2-9C11.2 2.3 9.1 0 6 0Z" className="fill-sala-accent" />
              <circle cx="6" cy="5" r="2" fill="#E9E2D0" />
            </svg>
            <span className="truncate">{p.countryName}</span>
            {p.sector && <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B6B6B]">· {p.sector}</span>}
          </span>
          {tag && <span className="shrink-0 pr-6 font-mono text-[10px] uppercase tracking-[0.14em] text-sala-accent-dark">● {tag}</span>}
        </div>

        <div className="relative mt-3.5 aspect-video overflow-hidden rounded-[8px] bg-[#0D0D0D]">
          <WebsitePreview websiteUrl={p.websiteUrl} seed={p.id} />
        </div>

        <div className="mt-3.5 group/id flex items-center gap-2.5">{identity}</div>

        <p className="mt-2.5 font-serif text-[13px] italic leading-[1.55] text-[#14161A]">{p.tagline}</p>

        {(p.latestMilestone?.title || p.milestone) && (
          <p className="mt-3 border-l-2 border-sala-accent pl-2.5 text-[12px] leading-snug text-[#5B6068]">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#14161A]">Último hito </span>
            {p.latestMilestone?.title ?? p.milestone}
          </p>
        )}

        {p.badges.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-2.5 px-1">
            {p.badges.slice(0, 3).map((b, i) => <Stamp key={b} tilt={i % 2 ? 2 : -2}>{BADGE_LABEL[b] ?? b}</Stamp>)}
          </div>
        )}

        <div className="mt-auto pt-3.5 border-t border-dotted border-[#14161A]/60">
          <div className="flex items-center gap-2.5">
            <StageGlyph stage={p.stage} size={28} className="shrink-0 text-sala-accent" />
            <div>
              <p className="text-[12.5px] font-bold leading-tight text-[#14161A]">{stageLabel(p.stage)}</p>
              <p className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#5B6068]">{STAGE_BOTANY[p.stage]}</p>
            </div>
          </div>
          <div className="mt-3.5 flex gap-2">
            <Link
              href={`/radar/semillero/${p.slug}`}
              className="flex-1 h-[38px] flex items-center justify-center rounded-full bg-[#0D0D0D] text-white text-[12.5px] font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sala-accent"
            >
              Ver perfil en Nebbuler →
            </Link>
            {p.websiteUrl && (
              <a
                href={p.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visitar el sitio web de ${p.name}`}
                className="shrink-0 h-[38px] w-[38px] flex items-center justify-center rounded-full border border-[#14161A] text-[15px] hover:bg-white/60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sala-accent"
              >
                ↗
              </a>
            )}
          </div>
        </div>
      </article>
    </div>
  )
}
