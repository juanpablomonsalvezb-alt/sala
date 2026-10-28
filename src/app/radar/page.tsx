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
    'Rondas de financiamiento, startups y sectores que se mueven en América Latina. Filtra por país, sector y etapa.',
  alternates: { canonical: 'https://nebbuler.com/radar' },
}

export default async function RadarPage() {
  const deals = await getAllRadarDeals()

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
            Rondas, fundadores y sectores que están moviendo el ecosistema en la región.
          </p>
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
