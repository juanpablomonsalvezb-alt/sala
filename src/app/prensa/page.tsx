import type { Metadata } from 'next'
import Link from 'next/link'
import Nav from '@/components/nav'
import { FOUNDER_PATH, FOUNDER_INITIALS } from '@/lib/founder'
import { getFounder } from '@/lib/founder-server'

export const metadata: Metadata = {
  title: 'Sala de prensa — Nebbuler',
  description: 'Recursos para periodistas: bio del fundador, ángulos de cobertura, datos sobre el ecosistema de startups LATAM y contacto de prensa.',
  alternates: { canonical: 'https://nebbuler.com/prensa' },
  openGraph: {
    title: 'Sala de prensa — Nebbuler',
    description: 'Recursos para periodistas. Bio, ángulos de cobertura y contacto.',
    url: 'https://nebbuler.com/prensa',
  },
}

const ANGULOS = [
  {
    titulo: 'El venture capital de América Latina que no se contaba en español',
    bajada: 'La cobertura de startups y VC en la región sigue dominada por medios en inglés o con foco en Silicon Valley. Nebbuler sigue las rondas, los fundadores y el ecosistema emprendedor LATAM de cerca, en español, con columnas de opinión y un radar de inversión abierto.',
    keywords: ['venture capital', 'startups LATAM', 'medios en español', 'ecosistema emprendedor'],
  },
  {
    titulo: 'Nebbuler Fundadores: quién ayuda a las startups que recién parten',
    bajada: 'Entre la idea y la primera ronda hay un vacío de visibilidad: pocas startups en etapa temprana en LATAM logran que alguien afuera de su círculo las conozca. Nebbuler Fundadores es un programa de postulación que les da un primer escaparate — Semillero, columnas, boletín — antes de levantar capital.',
    keywords: ['startups early-stage', 'Nebbuler Fundadores', 'ecosistema LATAM', 'visibilidad'],
  },
  {
    titulo: 'Un radar de rondas de inversión, editorial y no exhaustivo',
    bajada: 'En vez de agregar cada ronda automáticamente, Nebbuler sigue una selección editorial de startups y rondas en América Latina, filtrable por país y sector — una apuesta por la curaduría frente al volumen.',
    keywords: ['rondas de inversión', 'radar de startups', 'datos LATAM', 'curaduría editorial'],
  },
]

const DATOS = [
  { cifra: 'Gratis', descripcion: 'Columnas, Radar y boletín no tienen costo para el lector.' },
  { cifra: '18 países', descripcion: 'Cobertura en LATAM hispanohablante: desde México hasta Argentina.' },
  { cifra: '2026', descripcion: 'Año de fundación de Nebbuler.' },
  { cifra: 'Fundadores', descripcion: 'Programa de postulación para startups en etapa temprana de la región.' },
]

export default async function PrensaPage() {
  const FOUNDER = await getFounder()
  return (
    <>
      <Nav />
      <main className="flex-1 bg-white">
        <div className="max-w-3xl mx-auto px-6 py-14">

          {/* Header */}
          <div className="mb-12">
            <p className="font-sans text-[11px] uppercase tracking-[0.15em] text-[#FF4F00] mb-3">
              Sala de prensa
            </p>
            <h1 className="font-serif text-[2rem] md:text-[2.5rem] font-bold text-[#121212] leading-tight mb-4">
              Recursos para periodistas
            </h1>
            <p className="font-sans text-[15px] text-[#555] leading-relaxed max-w-xl">
              Contacto directo, bio del fundador, ángulos de cobertura y datos sobre el ecosistema de startups de América Latina.
            </p>
            <div className="mt-6">
              <a
                href="mailto:prensa@nebbuler.com"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white font-sans text-[13px] font-semibold hover:bg-[#333] transition-colors"
              >
                prensa@nebbuler.com →
              </a>
            </div>
          </div>

          <div className="h-px bg-[#DEDEDE] mb-12" />

          {/* Fundador */}
          <section className="mb-14">
            <h2 className="font-sans text-[11px] uppercase tracking-[0.15em] text-[#999] mb-6">
              El fundador
            </h2>
            <div className="flex gap-6 items-start">
              <div className="w-16 h-16 rounded-full bg-[#121212] flex items-center justify-center flex-shrink-0">
                <span className="font-serif text-[22px] font-bold text-white">{FOUNDER_INITIALS}</span>
              </div>
              <div className="flex-1">
                <h3 className="font-serif text-[20px] font-bold text-[#121212] mb-1">
                  <Link href={FOUNDER_PATH} rel="author" className="hover:underline underline-offset-2">{FOUNDER.name}</Link>
                </h3>
                <p className="font-sans text-[13px] text-[#FF4F00] font-semibold mb-4">
                  Fundador y editor de Nebbuler · Startups y venture capital en América Latina
                </p>
                <div className="space-y-3 font-sans text-[14px] text-[#555] leading-relaxed mb-5">
                  <p className="whitespace-pre-line">
                    {FOUNDER.bio}
                  </p>
                  <p>
                    Disponible para entrevistas, citas y columnas de opinión en medios de negocios, tecnología y startups en América Latina.
                  </p>
                </div>
                <div className="border border-[#DEDEDE] bg-[#F7F7F7] p-4">
                  <p className="font-sans text-[10px] uppercase tracking-[0.1em] text-[#999] mb-2">
                    Bio corta (para pie de foto / cita en nota)
                  </p>
                  <p className="font-sans text-[13px] text-[#444] leading-relaxed italic">
                    "Sebastián Monsálvez, de Concepción, Chile, es fundador y editor de Nebbuler, medio digital sobre startups y venture capital de América Latina, y de Nebbuler Fundadores, programa de postulación para startups en etapa temprana de la región."
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="h-px bg-[#DEDEDE] mb-12" />

          {/* Ángulos */}
          <section className="mb-14">
            <h2 className="font-sans text-[11px] uppercase tracking-[0.15em] text-[#999] mb-6">
              Ángulos de cobertura sugeridos
            </h2>
            <div className="space-y-7">
              {ANGULOS.map((a, i) => (
                <div key={i} className="border-l-2 border-[#FF4F00] pl-5">
                  <h3 className="font-serif text-[16px] font-bold text-[#121212] mb-2 leading-snug">
                    {a.titulo}
                  </h3>
                  <p className="font-sans text-[13px] text-[#555] leading-relaxed mb-3">
                    {a.bajada}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {a.keywords.map((kw) => (
                      <span key={kw} className="font-sans text-[10px] uppercase tracking-[0.07em] text-[#999] border border-[#E5E5E5] px-2 py-0.5">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="h-px bg-[#DEDEDE] mb-12" />

          {/* Datos */}
          <section className="mb-14">
            <h2 className="font-sans text-[11px] uppercase tracking-[0.15em] text-[#999] mb-6">
              Nebbuler en datos
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {DATOS.map((d, i) => (
                <div key={i} className="border border-[#DEDEDE] p-4">
                  <p className="font-serif text-[1.2rem] font-bold text-[#121212] mb-1">{d.cifra}</p>
                  <p className="font-sans text-[11px] text-[#666] leading-snug">{d.descripcion}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="h-px bg-[#DEDEDE] mb-12" />

          {/* Sobre Nebbuler */}
          <section className="mb-14">
            <h2 className="font-sans text-[11px] uppercase tracking-[0.15em] text-[#999] mb-4">
              Sobre Nebbuler (para boilerplate)
            </h2>
            <div className="border border-[#DEDEDE] bg-[#F7F7F7] p-5">
              <p className="font-sans text-[13px] text-[#444] leading-relaxed italic">
                "Nebbuler es un medio digital sobre startups de América Latina: columnas de fundadores, un radar de rondas de inversión y research del ecosistema de venture capital regional. También opera Nebbuler Fundadores, un programa de postulación exclusivo para startups que recién están partiendo en la región. Opera en 18 países de LATAM hispanohablante. nebbuler.com"
              </p>
            </div>
          </section>

          {/* Contacto */}
          <div className="bg-[#121212] text-white p-6">
            <p className="font-sans text-[11px] uppercase tracking-[0.12em] text-[#AAAAAA] mb-3">
              Contacto de prensa
            </p>
            <p className="font-serif text-[18px] font-bold mb-1">{FOUNDER.name}</p>
            <p className="font-sans text-[13px] text-[#AAAAAA] mb-4">Fundador, Nebbuler</p>
            <a
              href="mailto:prensa@nebbuler.com"
              className="font-sans text-[14px] text-[#FF4F00] hover:underline"
            >
              prensa@nebbuler.com
            </a>
            <p className="font-sans text-[12px] text-[#666] mt-3">
              Tiempo de respuesta habitual: menos de 24 horas. Disponible para entrevistas en español.
            </p>
          </div>

        </div>
      </main>
    </>
  )
}
