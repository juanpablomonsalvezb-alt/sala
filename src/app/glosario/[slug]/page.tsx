import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Nav from '@/components/nav'
import SubscribeWidget from '@/components/newsletter/SubscribeWidget'
import { createClient } from '@/lib/supabase/server'
import { getTermBySlug, isIndexable, pageHeading, publicTerms, relatedTerms } from '@/lib/glossary-utils'

const BASE = 'https://nebbuler.com'

export const revalidate = 3600

export function generateStaticParams() {
  return publicTerms().map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const t = getTermBySlug(slug)
  if (!t) return {}
  return {
    title: { absolute: `${pageHeading(t)}: definición y ejemplo | Nebbuler` },
    description: t.def,
    alternates: { canonical: `${BASE}/glosario/${t.slug}` },
    robots: isIndexable(t) ? { index: true, follow: true } : { index: false, follow: true },
  }
}

type RelatedColumn = { title: string; href: string }

// Hasta 3 columnas publicadas cuyo título, bajada o etiquetas mencionan el término.
async function relatedColumns(term: string, alt?: string): Promise<RelatedColumn[]> {
  try {
    const supabase = await createClient()
    const needles = [term, alt].filter((x): x is string => !!x && x.length >= 3).map((x) => x.toLowerCase())
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase as any)
      .from('sala_posts')
      .select('title, slug, subtitle, tags, sala_creators!inner(slug)')
      .not('published_at', 'is', null)
      .order('published_at', { ascending: false })
      .limit(200)
    type Row = { title: string; slug: string; subtitle: string | null; tags: string[] | null; sala_creators: { slug: string } }
    return ((data ?? []) as Row[])
      .filter((p) => {
        const hay = `${p.title} ${p.subtitle ?? ''} ${(p.tags ?? []).join(' ')}`.toLowerCase()
        return needles.some((n) => new RegExp(`(^|[^a-záéíóúñ0-9])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-záéíóúñ0-9]|$)`, 'i').test(hay))
      })
      .slice(0, 3)
      .map((p) => ({ title: p.title, href: `/${p.sala_creators.slug}/${p.slug}` }))
  } catch {
    return []
  }
}

// Párrafos separados por línea en blanco. **Texto** va en negrita (encabezado en línea o de línea completa).
function Bold({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith('**') ? <strong key={i} className="font-semibold text-[#111]">{part.slice(2, -2)}</strong> : part,
      )}
    </>
  )
}

function Prose({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((block, i) => {
        const m = block.match(/^\*\*(.+?)\*\*\s*$/)
        if (m) return <h2 key={i} className="font-serif font-bold text-[22px] mt-8 mb-2 text-[#111]">{m[1]}</h2>
        return <p key={i} className="mb-4"><Bold text={block} /></p>
      })}
    </>
  )
}

export default async function TermPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const t = getTermBySlug(slug)
  if (!t) notFound()

  const related = relatedTerms(t)
  const columns = await relatedColumns(t.term, t.alt)
  const url = `${BASE}/glosario/${t.slug}`

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'DefinedTerm',
      name: t.term,
      description: t.def,
      url,
      inLanguage: 'es',
      inDefinedTermSet: `${BASE}/glosario`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Nebbuler', item: BASE },
        { '@type': 'ListItem', position: 2, name: 'Glosario', item: `${BASE}/glosario` },
        { '@type': 'ListItem', position: 3, name: t.term, item: url },
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />
      <main className="max-w-3xl mx-auto px-6 py-12">
        <nav aria-label="Ruta" className="font-sans text-[12px] text-[#767676] mb-6">
          <Link href="/" className="hover:text-[#C8420F]">Nebbuler</Link> / <Link href="/glosario" className="hover:text-[#C8420F]">Glosario</Link> / <span className="text-[#111]">{t.term}</span>
        </nav>

        <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C8420F] mb-3">{t.category}</p>
        <h1 className="font-serif font-bold text-[clamp(32px,5vw,48px)] leading-[1.1] tracking-[-0.02em]">{pageHeading(t)}</h1>
        {t.alt && <p className="mt-2 font-serif italic text-[18px] text-[#555]">{t.alt}</p>}

        <aside aria-label="Definición corta" className="mt-8 border border-[#111] bg-white px-6 py-5">
          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.12em] text-[#767676] mb-2">Definición corta</p>
          <p className="font-sans text-[17px] leading-relaxed">{t.def}</p>
        </aside>

        <article className="mt-8 font-sans text-[16px] leading-[1.65] text-[#333] max-w-[40rem]">
          {t.explanation && <Prose text={t.explanation} />}

          {t.formula && (
            <section className="mt-8">
              <h2 className="font-serif font-bold text-[22px] mb-2 text-[#111]">Fórmula</h2>
              <p className="font-sans text-[17px] bg-white border border-[#E4E0DA] px-4 py-3 whitespace-pre-line [font-variant-numeric:tabular-nums]">{t.formula}</p>
            </section>
          )}

          {t.example && (
            <section className="mt-8">
              <h2 className="font-serif font-bold text-[22px] mb-2 text-[#111]">Ejemplo en LATAM</h2>
              <p>{t.example}</p>
              <p className="mt-2 text-[12px] text-[#767676]">Las cifras son ilustrativas.</p>
            </section>
          )}
        </article>

        {related.length > 0 && (
          <section className="mt-12 border-t border-[#111] pt-6">
            <h2 className="font-serif font-bold text-[22px] mb-3">Términos relacionados</h2>
            <ul className="flex flex-wrap gap-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/glosario/${r.slug}`} className="inline-block border border-[#CFCAC3] bg-white px-3 py-1.5 font-sans text-[13px] hover:border-[#111]">
                    {r.term}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {columns.length > 0 && (
          <section className="mt-10">
            <h2 className="font-serif font-bold text-[22px] mb-3">Columnas relacionadas</h2>
            <ul className="space-y-2">
              {columns.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} className="font-serif text-[17px] underline underline-offset-2 hover:text-[#C8420F]">{c.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-12 bg-[#0D0D0D] text-white px-6 py-8">
          <p className="font-serif font-bold text-[22px] mb-1">El venture capital de LATAM, cada semana en tu correo</p>
          <p className="font-sans text-[14px] text-[#A0A0A0] mb-4">Rondas, startups y análisis, sin relleno. Gratis y puedes salir cuando quieras.</p>
          <SubscribeWidget darkPill placeholder="tu@correo.com" ctaLabel="Suscribirme" />
        </section>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  )
}
