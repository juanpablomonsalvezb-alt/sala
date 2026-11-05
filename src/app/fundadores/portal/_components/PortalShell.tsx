'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/fundadores/portal', label: 'Inicio' },
  { href: '/fundadores/portal/startup', label: 'Mi startup' },
  { href: '/fundadores/portal/hitos', label: 'Hitos' },
  { href: '/fundadores/portal/guia', label: 'Guía por país', soon: true },
  { href: '/fundadores/portal/convocatorias', label: 'Convocatorias', soon: true },
  { href: '/fundadores/portal/testers', label: 'Testers', soon: true },
  { href: '/fundadores/portal/visibilidad', label: 'Visibilidad' },
  { href: '/fundadores/portal/rondas', label: 'Rondas', soon: true },
]

export default function PortalShell({
  startupName,
  founderName,
  children,
}: {
  startupName: string
  founderName: string | null
  children: React.ReactNode
}) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-[#F4F3F0] text-[#14161A] font-sans md:grid md:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="bg-[#101215] text-white md:sticky md:top-0 md:h-screen md:overflow-y-auto flex flex-col gap-5 px-4 py-5 md:py-6">
        <div className="px-2">
          <div className="flex items-center gap-2.5">
            <Image src="/nebbuler-logo-128.png" alt="" width={32} height={32} className="rounded-md" />
            <div>
              <p className="font-serif font-bold text-[16px] leading-tight tracking-[0.04em] text-white">
                Nebbuler Fundadores
              </p>
              <span className="inline-block mt-1 text-[9px] font-bold uppercase tracking-[0.14em] rounded bg-[#FF4F00] text-white px-1.5 py-0.5">
                Beta
              </span>
            </div>
          </div>
          <p className="text-[10px] tracking-[0.2em] font-medium text-[#C8A96A] mt-3">PORTAL PRIVADO</p>
        </div>

        <div className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-white/50">Representante</p>
          <p className="font-semibold text-[14px] text-white mt-0.5 break-words">{founderName || 'Fundador'}</p>
          <p className="text-[13px] text-white/60 break-words">{startupName}</p>
        </div>

        <nav aria-label="Secciones del portal" className="flex md:flex-col gap-1 overflow-x-auto -mx-1 px-1">
          {NAV.map((item) => {
            const active = item.href === '/fundadores/portal' ? pathname === item.href : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center justify-between gap-2 whitespace-nowrap rounded px-3 py-2 text-[14px] font-medium transition-colors ${
                  active
                    ? 'bg-white/10 text-white shadow-[inset_2px_0_0_#FF4F00]'
                    : 'text-white/60 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.label}
                {item.soon && (
                  <span className="text-[9px] uppercase tracking-[0.1em] border border-white/20 rounded px-1.5 py-0.5 text-white/50">
                    Pronto
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        <div className="hidden md:flex flex-col gap-2 mt-auto px-2 text-[12px] text-white/50">
          <Link href="/" className="hover:text-white">← Volver a nebbuler.com</Link>
          <span>Acceso por invitación. Solo startups seleccionadas por el equipo.</span>
        </div>
      </aside>

      <main className="min-w-0 px-4 py-6 md:px-10 md:py-9 pb-20">
        <div className="mx-auto max-w-[980px] flex flex-col gap-7">{children}</div>
      </main>
    </div>
  )
}
