import Image from 'next/image'
import { stageLabel, type SemilleroProject } from '@/lib/semillero-shared'

export default function SemilleroCard({ p }: { p: SemilleroProject }) {
  return (
    <article className="flex flex-col gap-1.5 border border-[#111111] bg-white p-4">
      <div className="flex items-center gap-2">
        {p.logoUrl ? (
          <div className="relative w-5 h-5 shrink-0 overflow-hidden">
            <Image src={p.logoUrl} alt={p.name} fill className="object-contain" sizes="20px" />
          </div>
        ) : (
          <span className="flex items-center justify-center w-5 h-5 shrink-0 bg-[#111111] text-[11px] leading-none text-[#FF4F00]" aria-hidden>
            ❋
          </span>
        )}
        <span className="text-[13px] font-bold text-[#111] truncate">{p.name}</span>
      </div>

      <p className="text-[11px] text-[#111]">
        {p.flagEmoji} {p.countryName}
        {p.sector ? ` · ${p.sector}` : ''}
      </p>

      <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-[#3B3B3B]">
        {stageLabel(p.stage)}
      </p>

      {p.websiteUrl && (
        <a
          href={p.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto pt-2.5 border-t border-[#EFEFEF] text-[10px] font-bold uppercase tracking-[0.06em] text-[#FF4F00] hover:text-[#D43D00] transition-colors"
        >
          Ver sitio →
        </a>
      )}
    </article>
  )
}
