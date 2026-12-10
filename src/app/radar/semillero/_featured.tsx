import Image from 'next/image'
import Link from 'next/link'
import { STAGE_BOTANY, stageLabel, type SemilleroProject } from '@/lib/semillero-shared'
import { StageGlyph, Stamp, catalogLabel } from '@/components/semillero/ornaments'

// Ejemplar destacado: ocupa todo el ancho, con portada si existe.
export default function FeaturedProject({ p }: { p: SemilleroProject }) {
  const text = p.problem ?? p.tagline
  return (
    <Link
      href={`/radar/semillero/${p.slug}`}
      className="group mb-12 grid border border-[#14161A] bg-[#FBF9F4] shadow-[6px_6px_0_#14161A] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4F00]"
    >
      <div className="relative min-h-[220px] border-b border-[#14161A] bg-[#E9E2D0] md:border-b-0 md:border-r">
        {p.coverUrl ? (
          <Image src={p.coverUrl} alt={`Portada de ${p.name}`} fill className="object-cover" sizes="(min-width:768px) 45vw, 100vw" />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-[#FF4F00]">
            <StageGlyph stage={p.stage} size={132} />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-4 p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <Stamp>Ejemplar destacado</Stamp>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5B6068]">Ficha {catalogLabel(p.number)}</span>
        </div>
        <h2 className="font-serif text-[clamp(28px,4vw,40px)] font-bold leading-[1.08] text-[#14161A]">{p.name}</h2>
        <p className="font-serif text-[18px] italic leading-snug text-[#2A2D33]">{p.tagline}</p>
        {p.problem && <p className="line-clamp-3 text-[14px] leading-[1.6] text-[#5B6068]">{text}</p>}
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#14161A]">
          {[p.countryName, p.sector, `${stageLabel(p.stage)} (${STAGE_BOTANY[p.stage].toLowerCase()})`].filter(Boolean).join('  /  ')}
        </p>
        <span className="mt-auto text-[12px] font-bold uppercase tracking-[0.08em] text-[#FF4F00] group-hover:text-[#D43D00]">
          Ver la ficha completa →
        </span>
      </div>
    </Link>
  )
}
