import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Nav from '@/components/nav'
import SubscribeWidget from '@/components/newsletter/SubscribeWidget'
import { safeJsonLd } from '@/lib/rateLimit'
import { getFounderColumns } from '@/lib/official-content'
import {
  FOUNDER_URL,
  FOUNDER_INITIALS,
  founderPersonSchema,
} from '@/lib/founder'
import { getFounder } from '@/lib/founder-server'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const FOUNDER = await getFounder()
  const TITLE = `${FOUNDER.name} · Fundador de Nebbuler`
  return {
    title: { absolute: TITLE },
    description: FOUNDER.bio,
    alternates: { canonical: FOUNDER_URL },
    openGraph: {
      title: TITLE,
      description: FOUNDER.shortBio,
      url: FOUNDER_URL,
      type: 'profile',
      ...(FOUNDER.photo ? { images: [{ url: FOUNDER.photo }] } : {}),
    },
    twitter: { card: 'summary', title: TITLE, description: FOUNDER.shortBio },
  }
}

export default async function FounderPage() {
  const FOUNDER = await getFounder()
  const TITLE = `${FOUNDER.name} · Fundador de Nebbuler`
  const columns = await getFounderColumns(9)

  const profileJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: FOUNDER_URL,
    name: TITLE,
    inLanguage: 'es',
    mainEntity: founderPersonSchema(FOUNDER),
    ...(columns.length
      ? {
          hasPart: columns.map((c) => ({
            '@type': 'Article',
            headline: c.title,
            url: `https://nebbuler.com/${c.creatorSlug}/${c.slug}`,
            datePublished: c.publishedAt,
          })),
        }
      : {}),
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Nebbuler', item: 'https://nebbuler.com' },
      { '@type': 'ListItem', position: 2, name: 'Sobre', item: 'https://nebbuler.com/sobre' },
      { '@type': 'ListItem', position: 3, name: FOUNDER.name, item: FOUNDER_URL },
    ],
  }

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#121212]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(profileJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />
      <Nav />

      <main className="max-w-5xl mx-auto px-6 py-12 sm:py-16">
        <p className="font-sans text-[13px] text-[#666] mb-8">
          <Link href="/sobre" className="hover:underline underline-offset-2">Sobre Nebbuler</Link>
          {' / '}
          {FOUNDER.name}
        </p>

        {/* Presentación */}
        <section className="flex flex-col sm:flex-row gap-10 items-start pb-12 border-b border-[#121212]">
          <div className="relative w-[180px] h-[216px] sm:w-[220px] sm:h-[264px] shrink-0 bg-[#E8E4DE] border border-[#DEDEDE] overflow-hidden flex items-center justify-center">
            {FOUNDER.photo ? (
              <Image
                src={FOUNDER.photo}
                alt={`Foto de ${FOUNDER.name}`}
                fill
                className="object-cover"
                sizes="220px"
                priority
              />
            ) : (
              <span aria-hidden="true" className="font-serif text-[56px] font-bold text-[#121212]/70">
                {FOUNDER_INITIALS}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0 flex flex-col gap-5">
            <p className="font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-[#D43D00]">
              {FOUNDER.role} · {FOUNDER.location}
            </p>
            <h1 className="font-serif font-bold text-[clamp(38px,6vw,60px)] leading-[1.05] tracking-[-0.01em]">
              {FOUNDER.name}
            </h1>
            <p className="font-serif text-[19px] sm:text-[21px] leading-[1.55] max-w-2xl whitespace-pre-line">
              {FOUNDER.bio}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#suscribirse"
                className="bg-[#FF4F00] text-[#121212] font-sans font-bold text-[15px] px-5 py-3.5 hover:bg-[#D43D00] hover:text-white transition-colors"
              >
                Recibir sus columnas
              </a>
              {FOUNDER.links.map((l) => (
                <a
                  key={l.url}
                  href={l.url}
                  rel="me noopener"
                  target="_blank"
                  className="border border-[#121212] font-sans font-semibold text-[14px] px-4 py-3.5 hover:bg-[#121212] hover:text-white transition-colors"
                >
                  {l.label}
                </a>
              ))}
              {FOUNDER.email && (
                <a
                  href={`mailto:${FOUNDER.email}`}
                  className="border border-[#121212] font-sans font-semibold text-[14px] px-4 py-3.5 hover:bg-[#121212] hover:text-white transition-colors"
                >
                  Escríbeme
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Columnas */}
        <section className="pt-12" aria-labelledby="columnas-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-8">
            <h2 id="columnas-heading" className="font-serif font-bold text-[28px] sm:text-[30px]">
              Columnas de {FOUNDER.name}
            </h2>
            <Link href="/columnas" className="font-sans text-[14px] font-semibold hover:text-[#D43D00]">
              Ver todas →
            </Link>
          </div>

          {columns.length === 0 ? (
            <p className="font-sans text-[14px] text-[#666]">Pronto, la primera columna.</p>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {columns.map((c) => (
                <Link
                  key={c.id}
                  href={`/${c.creatorSlug}/${c.slug}`}
                  className="group border-t-[3px] border-[#121212] pt-4 flex flex-col gap-2.5"
                >
                  <span className="font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-[#D43D00]">
                    {c.category ?? 'Columna'}
                  </span>
                  <h3 className="font-serif font-bold text-[20px] leading-[1.35] group-hover:text-[#D43D00] transition-colors">
                    {c.title}
                  </h3>
                  {c.excerpt && (
                    <p className="font-sans text-[14px] text-[#444] leading-relaxed line-clamp-2">{c.excerpt}</p>
                  )}
                  <p className="font-sans text-[12px] text-[#666]">
                    {new Date(c.publishedAt).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })}
                    {' · '}
                    {c.readTimeMinutes} min de lectura
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Suscripción */}
        <section id="suscribirse" className="mt-16 scroll-mt-24 bg-white border border-[#DEDEDE] p-6 sm:p-10">
          <SubscribeWidget
            title={`Las columnas de ${FOUNDER.name.split(' ')[0]}, en tu correo`}
            description="Startups LATAM cada semana: columnas, rondas y fundadores que deberías conocer. Gratis. Baja cuando quieras."
            ctaLabel="Suscribirme gratis"
          />
        </section>

        {/* Fundadores */}
        <section className="mt-10 bg-[#121212] text-[#F6F4F1] p-8 sm:p-10 flex flex-col sm:flex-row gap-6 sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif font-bold text-[24px] sm:text-[26px] mb-2">¿Tienes una startup en etapa temprana?</h2>
            <p className="font-sans text-[15px] text-[#CFCBC4] leading-relaxed">
              Leo personalmente cada postulación a Nebbuler Fundadores.
            </p>
          </div>
          <Link
            href="/fundadores/postular"
            className="self-start sm:self-auto shrink-0 bg-[#FF4F00] text-[#121212] font-sans font-bold text-[15px] px-6 py-3.5 hover:bg-white transition-colors"
          >
            Postular mi startup
          </Link>
        </section>
      </main>
    </div>
  )
}
