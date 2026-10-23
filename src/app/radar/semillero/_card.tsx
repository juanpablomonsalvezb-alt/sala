import Image from 'next/image'
import { SEMILLERO_STAGES, stageLabel, type SemilleroProject } from '@/lib/semillero-shared'

export default function SemilleroCard({ p, index }: { p: SemilleroProject; index?: number }) {
  const level = Math.max(1, SEMILLERO_STAGES.findIndex((s) => s.value === p.stage) + 1)
  return (
    <article className="group relative bg-white p-6 flex flex-col border border-[#121212] transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0_#FF4F00]">
      <div className="flex items-start justify-between gap-3 mb-5">
        {p.logoUrl ? (
          <div className="relative w-12 h-12 shrink-0 border border-[#E0E0E0] bg-[#FAFAFA]">
            <Image src={p.logoUrl} alt={p.name} fill className="object-contain p-1.5" sizes="48px" />
          </div>
        ) : (
          <span className="flex items-center justify-center w-12 h-12 shrink-0 bg-[#121212] text-[22px] leading-none text-[#FF4F00]" aria-hidden>
            ❋
          </span>
        )}
        {index !== undefined && (
          <span className="font-serif italic text-[34px] leading-none text-[#FF4F00]/40">
            {String(index).padStart(2, '0')}
          </span>
        )}
      </div>

      <h3 className="font-serif font-bold text-[24px] leading-[1.1] text-[#111]">{p.name}</h3>
      <p className="mt-1.5 text-[11px] font-bold text-[#767676] uppercase tracking-[0.08em]">
        {p.flagEmoji} {p.countryName}
        {p.founderName ? ` · ${p.founderName}` : ''}
      </p>

      <p className="mt-4 text-[15px] text-[#333] leading-relaxed">{p.tagline}</p>

      {p.milestone && (
        <p className="mt-4 border-l-[3px] border-[#FF4F00] pl-3 text-[13px] text-[#555] leading-snug">
          <span className="block font-bold uppercase tracking-[0.08em] text-[10px] text-[#111] mb-0.5">Último hito</span>
          {p.milestone}
        </p>
      )}

      <div className="mt-auto pt-6">
        <div className="flex gap-1" role="img" aria-label={`Etapa: ${stageLabel(p.stage)}`}>
          {SEMILLERO_STAGES.map((s, i) => (
            <span key={s.value} className={`h-1.5 flex-1 ${i < level ? 'bg-[#FF4F00]' : 'bg-[#E8E8E8]'}`} />
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#FF4F00]">{stageLabel(p.stage)}</span>
          {p.sector && (
            <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#666] border border-[#DEDEDE] px-2 py-0.5">
              {p.sector}
            </span>
          )}
        </div>
      </div>

      {(p.websiteUrl || p.linkedinUrl) && (
        <div className="mt-4 pt-4 border-t border-[#EFEFEF] flex gap-4">
          {p.websiteUrl && (
            <a href={p.websiteUrl} target="_blank" rel="noopener noreferrer"
              className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#FF4F00] hover:text-[#D43D00] transition-colors">
              Visitar sitio →
            </a>
          )}
          {p.linkedinUrl && (
            <a href={p.linkedinUrl} target="_blank" rel="noopener noreferrer"
              className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#767676] hover:text-[#111] transition-colors">
              LinkedIn →
            </a>
          )}
        </div>
      )}
    </article>
  )
}
