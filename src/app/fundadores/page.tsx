import type { Metadata } from 'next'
import Link from 'next/link'
import Nav from '@/components/nav'

export const metadata: Metadata = {
  title: 'Nebbuler Fundadores — Startups en etapa temprana de LATAM',
  description:
    'Programa de postulación para startups que recién están partiendo en América Latina: desde una idea hasta los primeros clientes. Visibilidad en el Semillero, columnas, boletín y acceso a inversores.',
  alternates: { canonical: 'https://nebbuler.com/fundadores' },
  openGraph: {
    title: 'Nebbuler Fundadores — Startups en etapa temprana de LATAM',
    description:
      'Postula tu startup y ganá visibilidad en el ecosistema de venture capital de América Latina.',
    url: 'https://nebbuler.com/fundadores',
    images: [{ url: '/og-default-v2.png', width: 1200, height: 630 }],
  },
}

const LEVELS = [
  {
    title: 'Semillero',
    description:
      'Tu startup aparece en el Semillero de Nebbuler apenas tu ficha está completa y autorizada — visible para lectores y otros fundadores antes de tu primera ronda.',
  },
  {
    title: 'Columna',
    description:
      'Si tu caso lo justifica, Nebbuler Oficial puede escribir sobre tu startup en una columna — más alcance dentro del ecosistema LATAM.',
  },
  {
    title: 'Inversores',
    description:
      'Las startups con más tracción quedan en el radar de los inversores que siguen a Nebbuler.',
  },
]

const STEPS = [
  { label: 'Postula', description: 'Cuéntanos qué estás construyendo en el formulario de postulación.' },
  { label: 'Revisión', description: 'El equipo de Nebbuler revisa cada postulación individualmente.' },
  { label: 'Portal', description: 'Si encaja, accedés al portal: completá tu ficha, seguí tus hitos y subí de nivel de visibilidad.' },
]

export default function FundadoresPage() {
  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />

      <header className="border-b border-[#111] bg-[#FAFAFA]">
        <div className="max-w-5xl mx-auto px-6 py-14">
          <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-3">
            Nebbuler Fundadores
          </p>
          <h1 className="font-serif font-bold text-[clamp(32px,5vw,56px)] leading-[1.1] tracking-[-0.02em]">
            Para startups que recién
            <br />
            están partiendo en LATAM.
          </h1>
          <p className="mt-4 text-[15px] text-[#555] max-w-xl leading-relaxed">
            Un programa de postulación para startups en etapa temprana — desde una idea
            hasta los primeros clientes — en cualquier país de América Latina.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/fundadores/postular"
              className="inline-flex items-center justify-center bg-[#111] text-white text-[13px] font-semibold px-6 py-3 hover:bg-[#FF4F00] transition-colors"
            >
              Postular mi startup
            </Link>
            <Link
              href="/radar/semillero"
              className="inline-flex items-center justify-center border border-[#111] text-[13px] font-semibold px-6 py-3 hover:bg-[#111] hover:text-white transition-colors"
            >
              Ver el Semillero
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-14">
        <section>
          <h2 className="font-serif font-bold text-[22px] mb-6">Cómo funciona</h2>
          <ol className="flex flex-col gap-6">
            {STEPS.map((step, i) => (
              <li key={step.label} className="flex gap-4">
                <span className="font-mono text-[13px] text-[#999] mt-0.5 shrink-0">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <p className="font-semibold text-[15px]">{step.label}</p>
                  <p className="text-[14px] text-[#555] mt-1 leading-relaxed">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14">
          <h2 className="font-serif font-bold text-[22px] mb-6">Qué ganás</h2>
          <div className="flex flex-col divide-y divide-[#E0E0E0]">
            {LEVELS.map((level) => (
              <div key={level.title} className="py-6 first:pt-0">
                <p className="font-semibold text-[15px]">{level.title}</p>
                <p className="text-[14px] text-[#555] mt-1 leading-relaxed">{level.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14 border border-[#111] p-8 text-center">
          <p className="font-serif font-bold text-[20px]">¿Estás construyendo algo?</p>
          <p className="text-[14px] text-[#555] mt-2 max-w-md mx-auto leading-relaxed">
            La postulación toma unos minutos. Revisamos cada caso y te contactamos si encaja.
          </p>
          <Link
            href="/fundadores/postular"
            className="inline-flex items-center justify-center bg-[#111] text-white text-[13px] font-semibold px-6 py-3 mt-6 hover:bg-[#FF4F00] transition-colors"
          >
            Postular mi startup
          </Link>
        </section>
      </main>
    </div>
  )
}
