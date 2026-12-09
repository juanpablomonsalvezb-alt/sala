import type { Metadata } from 'next'
import Link from 'next/link'
import Nav from '@/components/nav'
import { getSemilleroProjects } from '@/lib/semillero'
import RadarTabs from '../_tabs'
import SemilleroClient from './_client'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Semillero — Startups que están empezando en LATAM | Nebbuler',
  description:
    'Proyectos con grandes ideas que apenas empiezan. Una selección curada por Nebbuler para darles visibilidad desde el primer día.',
  alternates: { canonical: 'https://nebbuler.com/radar/semillero' },
}

export default async function SemilleroPage() {
  const projects = await getSemilleroProjects()

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />
      <header className="border-b border-[#111] bg-[#FAFAFA]">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-3">
            Nebbuler Oficial
          </p>
          <h1 className="font-serif font-bold text-[clamp(32px,5vw,56px)] leading-[1.1] tracking-[-0.02em]">
            Semillero.
          </h1>
          <p className="mt-4 text-[15px] text-[#555] max-w-xl leading-relaxed">
            Proyectos con grandes ideas que apenas están empezando. Los seleccionamos a mano para
            que tengan visibilidad desde el primer día, antes de su primera ronda.
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-14">
        <RadarTabs active="semillero" />
        {projects.length === 0 ? (
          <p className="text-[14px] text-[#767676]">Pronto vamos a mostrar acá los primeros proyectos.</p>
        ) : (
          <SemilleroClient projects={projects} />
        )}

        <div className="mt-14 border border-[#111] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[14px] text-[#444] max-w-md">
            ¿Estás construyendo algo? Cuéntanos qué hace tu proyecto; te respondemos en 72 horas.
          </p>
          <Link
            href="/fundadores/postular"
            className="bg-[#FF4F00] text-white px-5 py-3 text-[12px] font-bold uppercase tracking-[0.04em] hover:bg-[#D43D00] transition-colors"
          >
            Postular mi proyecto →
          </Link>
        </div>
      </main>
    </div>
  )
}
