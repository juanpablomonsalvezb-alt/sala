import Image from 'next/image'
import { stageLabel, type SemilleroProject } from '@/lib/semillero-shared'

export default function SemilleroCard({ p }: { p: SemilleroProject }) {
  return (
    <div className="bg-white p-6 flex flex-col border border-[#DEDEDE]">
      <div className="flex items-center gap-3 mb-4">
        {p.logoUrl ? (
          <div className="relative w-10 h-10 shrink-0 border border-[#E0E0E0] bg-[#FAFAFA]">
            <Image src={p.logoUrl} alt={p.name} fill className="object-contain p-1" sizes="40px" />
          </div>
        ) : (
          <span className="text-[28px] leading-none shrink-0">{p.flagEmoji || '🌱'}</span>
        )}
        <div className="min-w-0">
          <h3 className="font-serif font-bold text-[17px] leading-tight text-[#111] truncate">{p.name}</h3>
          <p className="text-[11px] text-[#767676] uppercase tracking-[0.06em]">
            {p.flagEmoji} {p.countryName}
            {p.founderName ? ` · ${p.founderName}` : ''}
          </p>
        </div>
      </div>

      <p className="text-[13px] text-[#444] leading-relaxed mb-3">{p.tagline}</p>
      {p.milestone && (
        <p className="text-[12px] text-[#767676] leading-snug mb-4">
          <span className="font-bold uppercase tracking-[0.06em] text-[10px] text-[#111]">Último hito · </span>
          {p.milestone}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4 border-t border-[#EFEFEF]">
        <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#FF4F00] bg-[#FFF0E8] px-2 py-0.5">
          {stageLabel(p.stage)}
        </span>
        {p.sector && (
          <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#666] bg-[#F3F3F3] px-2 py-0.5">
            {p.sector}
          </span>
        )}
      </div>

      {(p.websiteUrl || p.linkedinUrl) && (
        <div className="mt-3 flex gap-4">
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
    </div>
  )
}
