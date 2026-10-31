import type { ReactNode } from 'react'

export function PageHead({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-2">
      <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#9A7B3F]">{label}</span>
      <h1 className="font-serif font-bold text-[28px] leading-tight text-balance">{title}</h1>
      {children && <p className="text-[15px] text-[#5B6068] max-w-[62ch]">{children}</p>}
    </header>
  )
}

export function Card({ children, highlight, className = '' }: { children: ReactNode; highlight?: boolean; className?: string }) {
  return (
    <div
      className={`bg-white rounded-lg border p-5 flex flex-col gap-3 min-w-0 shadow-[0_1px_2px_rgba(16,18,21,0.04)] ${
        highlight ? 'border-[#FF4F00]/60 border-t-2 border-t-[#FF4F00]' : 'border-[#E4E1DA]'
      } ${className}`}
    >
      {children}
    </div>
  )
}

const TAG_TONE = {
  neutral: 'text-[#5B6068] border-[#D9D5CC]',
  ok: 'text-[#0E7A55] border-[#0E7A55]/50 bg-[#0E7A55]/5',
  warn: 'text-[#8A5A00] border-[#8A5A00]/40 bg-[#8A5A00]/5',
  accent: 'text-[#D43D00] border-[#D43D00]/40 bg-[#D43D00]/5',
  gold: 'text-[#8A6D2F] border-[#C8A96A] bg-[#C8A96A]/10',
}

export function Tag({ children, tone = 'neutral' }: { children: ReactNode; tone?: keyof typeof TAG_TONE }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] ${TAG_TONE[tone]}`}>
      {children}
    </span>
  )
}

export const inputCls =
  'w-full rounded-md border border-[#D9D5CC] bg-[#FAF9F7] px-3 py-2 text-[15px] text-[#14161A] placeholder:text-[#9AA0A8] focus:border-[#14161A] focus:outline-none focus:ring-2 focus:ring-[#FF4F00]/30'

export const btnCls =
  'inline-flex items-center justify-center rounded-md bg-[#14161A] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#FF4F00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F00] disabled:opacity-50'

export const btnGhostCls =
  'inline-flex items-center justify-center rounded-md border border-[#D9D5CC] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#14161A] transition-colors hover:border-[#14161A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F00]'

export function Field({ label, htmlFor, children, className = '' }: { label: string; htmlFor: string; children: ReactNode; className?: string }) {
  return (
    <label htmlFor={htmlFor} className={`flex flex-col gap-1.5 text-[13px] text-[#5B6068] ${className}`}>
      {label}
      {children}
    </label>
  )
}
