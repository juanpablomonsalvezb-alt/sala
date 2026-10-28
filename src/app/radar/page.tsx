import type { Metadata } from 'next'
import Nav from '@/components/nav'
import { getAllRadarDeals } from '@/lib/radar'
import RadarDirectoryClient from './_client'
import RadarSectorChart from './_sector-chart'
import RadarTabs from './_tabs'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Radar de Startups LATAM — Nebbuler',
  description:
    'Rondas de financiamiento que Nebbuler sigue en América Latina — selección editorial, no una base de datos exhaustiva. Filtra por país, sector y etapa.',
  alternates: { canonical: 'https://nebbuler.com/radar' },
}

export default async function RadarPage() {
  const deals = await getAllRadarDeals()
  const countryCount = new Set(deals.map((d) => d.countryName)).size
  const sectorCount = new Set(deals.map((d) => d.sector).filter(Boolean)).size

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />
      <header className="border-b border-[#111] bg-[#FAFAFA]">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-3">
            Nebbuler Oficial
          </p>
          <h1 className="font-serif font-bold text-[clamp(32px,5vw,56px)] leading-[1.1] tracking-[-0.02em]">
            Radar de Startups LATAM.
          </h1>
          <p className="mt-4 text-[15px] text-[#555] max-w-xl leading-relaxed">
            Rondas de financiamiento que seguimos desde Nebbuler — una selección editorial,
            no un registro exhaustivo del ecosistema LATAM.
          </p>

          {deals.length > 0 && (
            <dl className="flex flex-wrap gap-x-10 gap-y-3 mt-8">
              <div className="flex flex-col gap-1">
                <dd className="font-serif text-[28px] font-bold text-[#111] leading-none">{deals.length}</dd>
                <dt className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#767676]">Rondas seguidas</dt>
              </div>
              <div className="flex flex-col gap-1">
                <dd className="font-serif text-[28px] font-bold text-[#111] leading-none">{countryCount}</dd>
                <dt className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#767676]">Países</dt>
              </div>
              <div className="flex flex-col gap-1">
                <dd className="font-serif text-[28px] font-bold text-[#111] leading-none">{sectorCount}</dd>
                <dt className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#767676]">Sectores</dt>
              </div>
            </dl>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-14">
        <RadarTabs active="rondas" />
        {deals.length === 0 ? (
          <p className="text-[14px] text-[#767676]">
            Todavía no hay rondas cargadas en el Radar.
          </p>
        ) : (
          <>
            <RadarSectorChart deals={deals} />
            <RadarDirectoryClient deals={deals} />
          </>
        )}
      </main>
    </div>
  )
}
