import Link from 'next/link'
import { NebbulerWordmark } from '@/components/nebbuler-wordmark'

export function SignalShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex-1 bg-[#0D0D0D] text-white [color-scheme:dark]">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/" aria-label="Nebbuler, inicio">
            <NebbulerWordmark size={20} variant="light" />
          </Link>
          <nav className="flex gap-6 text-[13px] text-white/70">
            <Link href="/servicios" className="hover:text-white">Servicios</Link>
            <Link href="/radar-report" className="hover:text-white">Informe Radar</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6">{children}</main>
      <footer className="mx-auto flex max-w-5xl flex-wrap gap-6 border-t border-white/10 px-6 py-8 text-[12px] text-white/50">
        <Link href="/" className="hover:text-white">Inicio</Link>
        <Link href="/radar" className="hover:text-white">Radar de Startups</Link>
        <Link href="/terminos" className="hover:text-white">Términos</Link>
        <Link href="/privacidad" className="hover:text-white">Privacidad</Link>
      </footer>
    </div>
  )
}

export const eyebrow = 'text-[11px] font-bold uppercase tracking-[0.2em] text-[#E8521A]'
