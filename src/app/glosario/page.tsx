import type { Metadata } from 'next'
import Nav from '@/components/nav'
import { indexableTerms, publicTerms } from '@/lib/glossary-utils'
import GlossaryClient from './_client'

export const metadata: Metadata = {
  title: 'Glosario de startups, venture capital y negocios | Nebbuler',
  description:
    'Más de 170 términos del mundo startup explicados en español: rondas, SAFE, runway, churn, unicornio, vesting y la jerga del ecosistema LATAM.',
  alternates: { canonical: 'https://nebbuler.com/glosario' },
}

export default function GlosarioPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: 'Glosario Nebbuler',
    url: 'https://nebbuler.com/glosario',
    inLanguage: 'es',
    // Solo los términos indexables: los cortos quedan fuera del marcado igual que del sitemap.
    hasDefinedTerm: indexableTerms().map((t) => ({
      '@type': 'DefinedTerm',
      name: t.term,
      description: t.def,
      url: `https://nebbuler.com/glosario/${t.slug}`,
      inDefinedTermSet: 'https://nebbuler.com/glosario',
    })),
  }

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />
      <header className="border-b border-[#111] bg-[#FAFAFA]">
        <div className="max-w-4xl mx-auto px-6 py-14">
          <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-3">Nebbuler Oficial</p>
          <h1 className="font-serif font-bold text-[clamp(32px,5vw,56px)] leading-[1.1] tracking-[-0.02em]">Glosario.</h1>
          <p className="mt-4 text-[15px] text-[#555] max-w-xl leading-relaxed">
            El idioma de las startups, el venture capital y los negocios, explicado sin vueltas. Los términos que
            aparecen en Nebbuler y los que vas a escuchar en cualquier ronda.
          </p>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-12">
        <GlossaryClient terms={publicTerms().map(({ term, slug, def, alt, category }) => ({ term, slug, def, alt, category }))} />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  )
}
