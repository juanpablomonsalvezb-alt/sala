import type { Metadata } from 'next'
import Link from 'next/link'
import { SignalShell, eyebrow } from '@/components/signal/shell'
import { InquiryForm } from '@/components/signal/inquiry-form'
import type { InquiryService } from '@/lib/inquiries/types'

export const metadata: Metadata = {
  title: 'Servicios para instituciones y empresas · Nebbuler',
  description:
    'Contenido white-label, reporte Radar LATAM trimestral y workshops sobre el ecosistema tech e IA para instituciones y corporaciones.',
  alternates: { canonical: 'https://nebbuler.com/servicios' },
}

const SERVICES: { id: InquiryService; title: string; description: string; audience: string }[] = [
  {
    id: 'white-label',
    title: 'Contenido white-label para instituciones',
    description:
      'Análisis y artículos sobre startups, tecnología y venture capital en América Latina, producidos para publicarse bajo la marca de tu institución.',
    audience: 'Universidades, gremios, organismos multilaterales, agencias públicas y fondos.',
  },
  {
    id: 'radar-mensual',
    title: 'Informe Radar LATAM por suscripción mensual',
    description:
      'Cada mes, el detalle completo de las rondas de inversión de la región por país, sector y etapa, con inversionistas, contexto investigado y análisis editorial.',
    audience: 'Fondos de venture capital, corporate venture, family offices y equipos de estrategia.',
  },
  {
    id: 'workshops',
    title: 'Workshops de ecosistema tech e IA',
    description:
      'Sesiones de trabajo sobre el ecosistema tecnológico latinoamericano y la aplicación de inteligencia artificial, adaptadas a las decisiones de tu equipo.',
    audience: 'Directorios, gerencias y equipos de innovación de corporaciones.',
  },
]

export default function ServiciosPage() {
  return (
    <SignalShell>
      <section className="py-20 sm:py-28">
        <p className={eyebrow}>Servicios</p>
        <h1 className="mt-5 max-w-3xl text-[38px] text-white sm:text-[58px]">
          El ecosistema latinoamericano, al servicio de tu organización.
        </h1>
        <p className="mt-6 max-w-xl text-[17px] text-white/70">
          Tres formas de trabajar con Nebbuler. Cuéntanos qué necesitas y conversemos.
        </p>
      </section>

      {SERVICES.map((s, i) => (
        <section key={s.id} id={s.id} className="grid gap-6 border-t border-white/15 py-14 md:grid-cols-[80px_1fr]">
          <p className="font-serif text-[28px] text-[#E8521A]">0{i + 1}</p>
          <div>
            <h2 className="text-[27px] text-white sm:text-[34px]">{s.title}</h2>
            <p className="mt-4 max-w-2xl text-[16px] text-white/75">{s.description}</p>
            <p className={`${eyebrow} mt-6`}>Para quién</p>
            <p className="mt-2 max-w-2xl text-[15px] text-white/75">{s.audience}</p>
            {s.id === 'radar-mensual' && (
              <Link
                href="/radar-report"
                className="mt-6 inline-block border border-[#E8521A] px-6 py-3 text-[14px] font-bold text-white hover:bg-[#E8521A] hover:text-[#0D0D0D]"
              >
                Ver planes y edición de muestra →
              </Link>
            )}
            <details className="group mt-8">
              <summary className="inline-block cursor-pointer list-none border border-[#E8521A] px-6 py-3 text-[14px] font-bold text-white hover:bg-[#E8521A] hover:text-[#0D0D0D] [&::-webkit-details-marker]:hidden">
                Conversemos <span className="inline-block group-open:rotate-90">→</span>
              </summary>
              <div className="mt-8 max-w-2xl">
                <InquiryForm service={s.id} />
              </div>
            </details>
          </div>
        </section>
      ))}
    </SignalShell>
  )
}
