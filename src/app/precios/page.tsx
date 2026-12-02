import type { Metadata } from 'next'
import Link from 'next/link'
import Nav from '@/components/nav'

export const metadata: Metadata = {
  title: 'Precios — Nebbuler',
  description:
    'Nebbuler es gratis: columnas, Radar de Startups y el boletín semanal no tienen costo. Postular a Nebbuler Fundadores tampoco lo tiene.',
  alternates: { canonical: 'https://nebbuler.com/precios' },
  openGraph: {
    title: 'Precios — Nebbuler',
    description: 'Columnas, Radar y boletín: gratis. Postular a Nebbuler Fundadores: gratis.',
    url: 'https://nebbuler.com/precios',
    type: 'website',
  },
}

const ITEMS = [
  {
    title: 'Columnas, Radar y boletín',
    price: 'Gratis',
    description: 'Leer las columnas de fundadores, el Radar de Startups y suscribirte al boletín semanal no tiene costo.',
  },
  {
    title: 'Postular a Nebbuler Fundadores',
    price: 'Gratis',
    description: 'Postular tu startup toma unos minutos y no cuesta nada. No todas las postulaciones avanzan.',
    href: '/fundadores/postular',
  },
]

export default function PreciosPage() {
  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />
      <header className="border-b border-[#111] bg-[#FAFAFA]">
        <div className="max-w-3xl mx-auto px-6 py-14">
          <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-3">Precios</p>
          <h1 className="font-serif font-bold text-[clamp(32px,5vw,52px)] leading-[1.1] tracking-[-0.02em]">
            Nebbuler es gratis.
          </h1>
          <p className="mt-4 text-[15px] text-[#555] max-w-xl leading-relaxed">
            Hoy no cobramos por nada de lo que hacemos: ni por leer, ni por postular tu startup.
          </p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-14">
        <div className="flex flex-col divide-y divide-[#E0E0E0]">
          {ITEMS.map((item) => (
            <div key={item.title} className="py-8 first:pt-0 flex items-start justify-between gap-6">
              <div>
                <p className="font-semibold text-[15px]">{item.title}</p>
                <p className="text-[14px] text-[#555] mt-1 leading-relaxed max-w-md">{item.description}</p>
                {item.href && (
                  <Link href={item.href} className="inline-block mt-3 text-[12px] font-bold uppercase tracking-[0.06em] text-[#FF4F00] hover:text-[#D43D00]">
                    Postular mi startup →
                  </Link>
                )}
              </div>
              <span className="font-serif font-bold text-[18px] shrink-0">{item.price}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
