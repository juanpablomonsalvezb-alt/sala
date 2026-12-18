import { safeJsonLd } from "@/lib/rateLimit"
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { NebbulerWordmark } from '@/components/nebbuler-wordmark'
import { FOUNDER_PATH, FOUNDER_INITIALS, ORG_ID, founderPersonSchema, founderRef } from '@/lib/founder'
import { getFounder } from '@/lib/founder-server'

export const metadata: Metadata = {
  title: 'Sobre Nebbuler · Startups de América Latina',
  description:
    'Nebbuler es un medio digital sobre startups de América Latina — columnas de fundadores, un radar de rondas de inversión — y Nebbuler Fundadores, un programa de postulación para startups que recién parten en la región.',
  alternates: { canonical: 'https://nebbuler.com/sobre' },
  openGraph: {
    title: 'Sobre Nebbuler · Startups de América Latina',
    description:
      'El venture capital que antes no se contaba. Columnas, Radar y Nebbuler Fundadores.',
    url: 'https://nebbuler.com/sobre',
    type: 'website',
  },
}

const ORG_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'Nebbuler',
  alternateName: 'Nebbuler - Startups de América Latina',
  url: 'https://nebbuler.com',
  logo: 'https://nebbuler.com/icon.png',
  image: 'https://nebbuler.com/icon.png',
  description:
    'Medio digital sobre startups de América Latina: columnas de fundadores, un radar de rondas de inversión y Nebbuler Fundadores, un programa de postulación para startups en etapa temprana.',
  foundingDate: '2025-01-01',
  foundingLocation: 'Santiago, Chile',
  founder: founderRef(),
  areaServed: [
    {
      '@type': 'Country',
      name: 'Chile',
    },
    {
      '@type': 'Country',
      name: 'Argentina',
    },
    {
      '@type': 'Country',
      name: 'Colombia',
    },
    {
      '@type': 'Country',
      name: 'México',
    },
    {
      '@type': 'Country',
      name: 'Perú',
    },
    {
      '@type': 'Country',
      name: 'Uruguay',
    },
    {
      '@type': 'Country',
      name: 'Bolivia',
    },
    {
      '@type': 'Country',
      name: 'Ecuador',
    },
    {
      '@type': 'Country',
      name: 'Paraguay',
    },
    {
      '@type': 'Country',
      name: 'Venezuela',
    },
    {
      '@type': 'Country',
      name: 'Guatemala',
    },
    {
      '@type': 'Country',
      name: 'Costa Rica',
    },
    {
      '@type': 'Country',
      name: 'Panamá',
    },
    {
      '@type': 'Country',
      name: 'Honduras',
    },
    {
      '@type': 'Country',
      name: 'El Salvador',
    },
    {
      '@type': 'Country',
      name: 'Nicaragua',
    },
    {
      '@type': 'Country',
      name: 'República Dominicana',
    },
    {
      '@type': 'Country',
      name: 'Cuba',
    },
    {
      '@type': 'Country',
      name: 'Puerto Rico',
    },
  ],
  slogan: 'Lo que se piensa bien, dura.',
  contactPoint: [
    {
      '@type': 'ContactPoint',
      email: 'hello@nebbuler.com',
      contactType: 'customer service',
      availableLanguage: ['es'],
    },
    {
      '@type': 'ContactPoint',
      email: 'hello@nebbuler.com',
      contactType: 'creator support',
      availableLanguage: ['es'],
    },
  ],
  knowsAbout: [
    'Startups de América Latina',
    'Venture capital LATAM',
    'Rondas de financiamiento',
    'Ecosistema emprendedor',
  ],
  isBasedIn: {
    '@type': 'City',
    name: 'Santiago',
    containedInPlace: {
      '@type': 'Country',
      name: 'Chile',
    },
  },
  sameAs: [
    'https://linkedin.com/company/nebbuler',
    'https://instagram.com/nebbuler',
  ],
  mainEntity: {
    '@type': 'WebSite',
    name: 'Nebbuler',
    url: 'https://nebbuler.com',
  },
}

export default async function SobrePage() {
  const FOUNDER = await getFounder()
  const FOUNDER_JSONLD = { '@context': 'https://schema.org', ...founderPersonSchema(FOUNDER) }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(ORG_JSONLD) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(FOUNDER_JSONLD) }}
      />

      <main className="min-h-screen bg-[#F6F4F1] text-[#121212]">
        {/* Barra roja top */}
        <div className="h-[3px] w-full bg-[#FF4F00]" />

        {/* Header */}
        <header className="border-b border-[#F0F0F0] px-6 py-5">
          <div className="max-w-2xl mx-auto">
            <Link href="/" className="flex items-center">
              <NebbulerWordmark size={20} />
            </Link>
          </div>
        </header>

        {/* Contenido */}
        <div className="max-w-2xl mx-auto px-6 py-16 sm:py-24">

          {/* Título */}
          <div className="mb-16">
            <h1 className="font-serif text-4xl sm:text-5xl text-[#121212] mb-6 leading-tight">
              Sobre Nebbuler
            </h1>
            <p className="font-serif text-xl text-[#444] italic leading-relaxed">
              Lo que se piensa bien, dura.
            </p>
          </div>

          {/* Separador */}
          <div className="w-12 h-[2px] bg-[#FF4F00] mb-16" />

          {/* Misión */}
          <section className="mb-14" aria-labelledby="mision-heading">
            <h2
              id="mision-heading"
              className="font-sans text-xs uppercase tracking-widest text-[#999] mb-4"
            >
              Misión
            </h2>
            <div className="border-l-2 border-[#FF4F00] pl-6">
              <p className="font-serif text-lg leading-relaxed text-[#121212]">
                El venture capital que antes no se contaba. Nebbuler sigue las rondas, los fundadores y el ecosistema emprendedor de América Latina de cerca, con columnas de opinión y datos que no están en ningún otro lado en español.
              </p>
            </div>
          </section>

          {/* Quién está detrás */}
          <section className="mb-14" aria-labelledby="quien-heading">
            <h2
              id="quien-heading"
              className="font-sans text-xs uppercase tracking-widest text-[#999] mb-4"
            >
              Quién está detrás
            </h2>
            <div className="flex gap-5 items-start">
              <div
                aria-hidden="true"
                className="relative w-16 h-20 shrink-0 bg-[#E8E4DE] border border-[#DEDEDE] overflow-hidden flex items-center justify-center font-serif font-bold text-[20px] text-[#121212]/70"
              >
                {FOUNDER.photo ? (
                  <Image src={FOUNDER.photo} alt="" fill className="object-cover" sizes="64px" />
                ) : (
                  FOUNDER_INITIALS
                )}
              </div>
              <div>
                <p className="font-serif text-lg font-bold text-[#121212] mb-2">{FOUNDER.name}</p>
                <p className="font-sans text-base text-[#444] leading-relaxed mb-3 whitespace-pre-line">{FOUNDER.bio}</p>
                <Link href={FOUNDER_PATH} rel="author" className="font-sans text-sm font-semibold text-[#121212] hover:text-[#D43D00]">
                  Conoce a {FOUNDER.name.split(' ')[0]} y lee sus columnas →
                </Link>
              </div>
            </div>
          </section>

          {/* Qué hacemos */}
          <section className="mb-14" aria-labelledby="modelo-heading">
            <h2
              id="modelo-heading"
              className="font-sans text-xs uppercase tracking-widest text-[#999] mb-4"
            >
              Qué hacemos
            </h2>
            <p className="font-sans text-base text-[#444] leading-relaxed mb-4">
              <span className="font-semibold text-[#121212]">Columnas y Radar.</span> Análisis y opinión sobre el ecosistema de startups LATAM, y un radar de rondas de inversión filtrable por país y sector.
            </p>
            <p className="font-sans text-sm text-[#666] leading-relaxed">
              <span className="font-semibold text-[#121212]">Nebbuler Fundadores.</span> Un programa de postulación para startups en etapa temprana — desde una idea hasta los primeros clientes — en cualquier país de América Latina.
            </p>
          </section>

          {/* Para lectores */}
          <section className="mb-14" aria-labelledby="lectores-heading">
            <h2
              id="lectores-heading"
              className="font-sans text-xs uppercase tracking-widest text-[#999] mb-4"
            >
              Para lectores
            </h2>
            <p className="font-sans text-base text-[#444] leading-relaxed mb-4">
              Nebbuler es gratis. No hay paywall ni suscripción de pago — leer las columnas, el Radar y el boletín no cuesta nada.
            </p>
            <ul className="space-y-3">
              {[
                'Columnas y Radar de Startups, sin costo',
                'Boletín semanal con rondas, research y fundadores',
                'Sin publicidad ni contenido patrocinado',
                'Baja del boletín cuando quieras',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 font-sans text-sm text-[#444]">
                  <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-[#FF4F00] flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* Para fundadores */}
          <section className="mb-14" aria-labelledby="fundadores-heading">
            <h2
              id="fundadores-heading"
              className="font-sans text-xs uppercase tracking-widest text-[#999] mb-4"
            >
              Para fundadores
            </h2>
            <p className="font-sans text-base text-[#444] leading-relaxed mb-6">
              Si estás construyendo una startup en América Latina, Nebbuler Fundadores te da visibilidad en el ecosistema: desde el Semillero hasta una columna o el radar de inversores.
            </p>
            <Link
              href="/fundadores/postular"
              className="inline-block border border-[#121212] text-[#121212] font-sans text-sm px-6 py-3 hover:bg-[#121212] hover:text-white transition-colors"
            >
              Postula tu startup →
            </Link>
          </section>

          {/* Separador */}
          <div className="w-full h-px bg-[#F0F0F0] my-14" />

          {/* Contacto */}
          <section className="mb-10" aria-labelledby="contacto-heading">
            <h2
              id="contacto-heading"
              className="font-sans text-xs uppercase tracking-widest text-[#999] mb-4"
            >
              Contacto
            </h2>
            <p className="font-sans text-base text-[#444] mb-2">
              Para creadores, prensa y soporte:
            </p>
            <a
              href="mailto:hello@nebbuler.com"
              className="font-sans text-base text-[#121212] underline underline-offset-4 hover:text-[#FF4F00] transition-colors"
            >
              hello@nebbuler.com
            </a>
          </section>

          {/* Legal */}
          <section aria-labelledby="legal-heading">
            <h2
              id="legal-heading"
              className="font-sans text-xs uppercase tracking-widest text-[#999] mb-4"
            >
              Legal
            </h2>
            <div className="flex gap-6">
              <Link
                href="/terminos"
                className="font-sans text-sm text-[#666] underline underline-offset-4 hover:text-[#121212] transition-colors"
              >
                Términos de servicio
              </Link>
              <Link
                href="/privacidad"
                className="font-sans text-sm text-[#666] underline underline-offset-4 hover:text-[#121212] transition-colors"
              >
                Política de privacidad
              </Link>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="border-t border-[#F0F0F0] px-6 py-8">
          <div className="max-w-2xl mx-auto">
            <Link
              href="/"
              className="font-sans text-sm text-[#999] hover:text-[#121212] transition-colors"
            >
              ← Volver al inicio
            </Link>
          </div>
        </footer>
      </main>
    </>
  )
}
