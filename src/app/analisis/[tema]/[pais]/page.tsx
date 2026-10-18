import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { TOPICS } from '@/data/seo-topics'
import { MARKETS } from '@/data/seo-matrix'
import { GUIDES } from '@/data/seo-guides'
import { creators } from '@/data/creators'
import { safeJsonLd } from '@/lib/rateLimit'
import { generateBreadcrumb } from '@/lib/internal-linking'
import { NebbulerWordmark } from "@/components/nebbuler-wordmark"

// Importar análisis generados (ambos archivos: original y expandido)
let generatedAnalysis: Record<string, { slug: string; title: string; content: string; generatedAt: string }> = {}
try {
  const analysisData = require('@/data/generated-content/analysis.json')
  const analysisExpandedData = require('@/data/generated-content/analysis-expanded.json')
  generatedAnalysis = { ...analysisData, ...analysisExpandedData }
} catch {
  // Si el archivo no existe, usamos objeto vacío
}

export const revalidate = false

export async function generateStaticParams() {
  return TOPICS.flatMap(topic =>
    MARKETS.map(market => ({ tema: topic.slug, pais: market.slug }))
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tema: string; pais: string }>
}): Promise<Metadata> {
  const { tema, pais } = await params
  const topic = TOPICS.find(t => t.slug === tema)
  const market = MARKETS.find(m => m.slug === pais)
  if (!topic || !market) return {}

  const title = `${topic.label} en ${market.label} — Análisis de expertos`
  return {
    title: `${title} | Nebbuler`,
    description: `Análisis independiente sobre ${topic.label.toLowerCase()} en ${market.label}. ${topic.description}. Publicaciones de expertos verificados en Nebbuler.`,
    alternates: { canonical: `https://nebbuler.com/analisis/${tema}/${pais}` },
    openGraph: {
      title: `${title} | Nebbuler`,
      description: `Análisis independiente sobre ${topic.label.toLowerCase()} en ${market.label}.`,
      type: 'website',
      url: `https://nebbuler.com/analisis/${tema}/${pais}`,
    },
  }
}

export default async function AnalisisPaisPage({
  params,
}: {
  params: Promise<{ tema: string; pais: string }>
}) {
  const { tema, pais } = await params
  const topic = TOPICS.find(t => t.slug === tema)
  const market = MARKETS.find(m => m.slug === pais)
  if (!topic || !market) notFound()

  // Creadores relacionados con esta disciplina
  const related = creators.filter(c => c.discipline === topic.discipline).slice(0, 4)

  // Usar contenido generado si está disponible
  const contentKey = `${tema}--${pais}`
  const generatedContent = generatedAnalysis[contentKey]?.content

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${topic.label} en ${market.label}`,
    description: `Análisis independiente sobre ${topic.label.toLowerCase()} en ${market.label}.`,
    url: `https://nebbuler.com/analisis/${tema}/${pais}`,
    mainEntity: {
      '@type': 'ItemList',
      name: `Expertos en ${topic.label} en ${market.label}`,
      itemListElement: related.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        url: `https://nebbuler.com/${c.slug}`,
      })),
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Nebbuler', item: 'https://nebbuler.com' },
        { '@type': 'ListItem', position: 2, name: 'Análisis', item: 'https://nebbuler.com/analisis' },
        { '@type': 'ListItem', position: 3, name: topic.label, item: `https://nebbuler.com/analisis/${tema}` },
        { '@type': 'ListItem', position: 4, name: market.label, item: `https://nebbuler.com/analisis/${tema}/${pais}` },
      ],
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <div className="min-h-screen bg-white">
        <header>
          <div className="h-[3px] bg-[#FF4F00] w-full" />
          <div className="border-b border-[#DEDEDE] py-3 px-6">
            <div className="max-w-4xl mx-auto flex items-center justify-between">
              <Link href="/">
                <NebbulerWordmark size={22} />
              </Link>
              <Link
                href="/directorio"
                className="font-sans text-[12px] font-medium text-[#666] hover:text-[#121212] transition-colors"
              >
                Ver directorio →
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 py-12">
          {/* Breadcrumb */}
          <nav className="font-sans text-[12px] text-[#999] mb-8 flex flex-wrap gap-1 items-center">
            <Link href="/" className="hover:text-[#121212]">Inicio</Link>
            <span>›</span>
            <Link href="/analisis" className="hover:text-[#121212]">Análisis</Link>
            <span>›</span>
            <Link href={`/analisis/${tema}`} className="hover:text-[#121212]">{topic.label}</Link>
            <span>›</span>
            <span className="text-[#121212]">{market.label}</span>
          </nav>

          {/* Hero */}
          <div className="mb-12 pb-10 border-b border-[#DEDEDE]">
            <p className="font-sans text-[11px] font-bold tracking-[0.2em] uppercase text-[#FF4F00] mb-3">
              {topic.discipline} · {market.flag} {market.label}
            </p>
            <h1 className="font-serif text-[2.5rem] font-bold text-[#121212] leading-[1.15] mb-4">
              {topic.label}
            </h1>
            <p className="font-sans text-[17px] text-[#555] leading-relaxed">
              {topic.description}
            </p>
          </div>

          {/* Main content */}
          {generatedContent && (
            <article className="mb-16">
              <div
                className="font-sans text-[16px] leading-[1.7] text-[#333] prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: generatedContent }}
              />
            </article>
          )}

          {/* Link to pillar page */}
          <section className="mb-16 pb-16 border-b border-[#DEDEDE]">
            <div className="bg-[#F7F7F7] border border-[#E0E0E0] p-6 flex items-start justify-between gap-6">
              <div>
                <p className="font-sans text-[11px] font-bold tracking-[0.2em] uppercase text-[#999] mb-2">
                  Profundiza más
                </p>
                <h3 className="font-serif text-[18px] font-bold text-[#121212] mb-2">
                  Guía completa sobre {topic.label.toLowerCase()}
                </h3>
                <p className="font-sans text-[13px] text-[#666]">
                  Análisis integral que consolida el conocimiento más profundo sobre este tema, disponible en 18 mercados latinoamericanos.
                </p>
              </div>
              <Link
                href={`/pillar/${tema}`}
                className="flex-shrink-0 inline-flex font-sans text-[12px] font-bold tracking-[0.1em] uppercase px-5 py-3 bg-[#FF4F00] text-white hover:bg-[#D43D00] transition-colors whitespace-nowrap h-fit"
              >
                Leer pillar →
              </Link>
            </div>
          </section>

          {/* FAQ */}
          {!generatedContent && (
            <section className="mb-16 pb-16 border-b border-[#DEDEDE]">
              <h2 className="font-serif text-[24px] font-bold text-[#121212] mb-8">
                Preguntas frecuentes
              </h2>
              <div className="space-y-6">
                {topic.questions.map((q, i) => (
                  <div key={i}>
                    <h3 className="font-sans text-[15px] font-bold text-[#121212] mb-3">
                      {i + 1}. {q}
                    </h3>
                    <p className="font-sans text-[14px] text-[#666] leading-relaxed">
                      Esta pregunta se responde en profundidad en los análisis de expertos verificados en Nebbuler.
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Creadores relacionados */}
          {related.length > 0 && (
            <section className="mb-16 pb-16 border-b border-[#DEDEDE]">
              <h2 className="font-sans text-[11px] font-bold tracking-[0.2em] uppercase text-[#999] mb-6">
                Expertos en {topic.label.toLowerCase()}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {related.map(creator => (
                  <Link
                    key={creator.slug}
                    href={`/${creator.slug}`}
                    className="border border-[#DEDEDE] p-5 hover:border-[#FF4F00] transition-colors group"
                  >
                    <p className="font-serif text-[16px] font-bold text-[#121212] group-hover:text-[#FF4F00] transition-colors mb-2">
                      {creator.name}
                    </p>
                    <p className="font-sans text-[12px] text-[#999] mb-3">
                      {creator.specialty}
                    </p>
                    <p className="font-sans text-[13px] text-[#666] line-clamp-2">
                      {creator.bio}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Related guides */}
          {GUIDES.slice(0, 4).length > 0 && (
            <section className="mb-16 pb-16 border-b border-[#DEDEDE]">
              <h2 className="font-sans text-[11px] font-bold tracking-[0.2em] uppercase text-[#999] mb-6">
                Guías prácticas
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {GUIDES.slice(0, 4)
                  .map(guide => (
                    <Link
                      key={guide.slug}
                      href={`/guia/${guide.slug}`}
                      className="border border-[#DEDEDE] p-4 hover:border-[#FF4F00] hover:bg-[#FAFAFA] transition-colors group"
                    >
                      <p className="font-serif text-[16px] font-bold text-[#121212] group-hover:text-[#FF4F00] transition-colors mb-2">
                        {guide.title}
                      </p>
                      <p className="font-sans text-[13px] text-[#666]">{guide.description}</p>
                    </Link>
                  ))}
              </div>
            </section>
          )}

          {/* Related topics */}
          <section>
            <h2 className="font-sans text-[11px] font-bold tracking-[0.2em] uppercase text-[#999] mb-6">
              Otros temas en {market.label}
            </h2>
            <div className="flex flex-wrap gap-2">
              {TOPICS.filter(t => t.slug !== tema)
                .slice(0, 5)
                .map(t => (
                  <Link
                    key={t.slug}
                    href={`/analisis/${t.slug}/${pais}`}
                    className="font-sans text-[12px] px-3 py-1.5 border border-[#DEDEDE] text-[#666] hover:border-[#FF4F00] hover:text-[#FF4F00] transition-colors"
                  >
                    {t.label}
                  </Link>
                ))}
            </div>
          </section>
        </main>
      </div>
    </>
  )
}
