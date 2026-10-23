import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { coverObjectPosition } from '@/lib/cover-focus'
import Nav from '@/components/nav'
import { getRevistaEditions } from '@/lib/official-content'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Revista Nebbuler — Startups LATAM',
  description:
    'La revista digital semanal de Nebbuler: rondas, fundadores y research sobre el ecosistema de startups de América Latina. Nueva edición cada sábado.',
  alternates: { canonical: 'https://nebbuler.com/revista' },
}

export default async function RevistaPage() {
  const editions = await getRevistaEditions(24)

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />
      <header className="border-b border-[#111] bg-[#FAFAFA]">
        <div className="max-w-5xl mx-auto px-6 py-14">
          <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-3">
            Nebbuler Oficial
          </p>
          <h1 className="font-serif font-bold text-[clamp(32px,5vw,56px)] leading-[1.1] tracking-[-0.02em]">
            La Revista de Startups.
          </h1>
          <p className="mt-4 text-[15px] text-[#555] max-w-xl leading-relaxed">
            Rondas, fundadores y research sobre el ecosistema de startups de América Latina.
            Edición nueva cada sábado.
          </p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-14">
        {editions.length === 0 ? (
          <p className="text-[14px] text-[#767676]">
            Todavía no hay ediciones publicadas — la primera llega este fin de semana.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-10">
            {editions.map((edition) => (
              <Link
                key={edition.id}
                href={`/${edition.creatorSlug}/${edition.slug}`}
                className="group"
              >
                <div className="relative aspect-[16/9] mb-4 overflow-hidden border border-[#E0E0E0] bg-[#FAFAFA]">
                  {edition.coverImageUrl ? (
                    <Image
                      src={edition.coverImageUrl}
                      alt={edition.title}
                      fill
                      className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      style={coverObjectPosition(edition.coverFocusX, edition.coverFocusY)}
                      sizes="(max-width: 640px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-[11px] uppercase tracking-[0.1em] text-[#BBB]">
                      Nebbuler
                    </div>
                  )}
                </div>
                <h2 className="font-serif font-bold text-[20px] leading-tight text-[#111] group-hover:text-[#FF4F00] transition-colors">
                  {edition.title}
                </h2>
                {edition.excerpt && (
                  <p className="mt-2 text-[14px] text-[#555] leading-relaxed line-clamp-2">
                    {edition.excerpt}
                  </p>
                )}
                <p className="mt-2 text-[11px] text-[#767676] uppercase tracking-[0.08em]">
                  {new Date(edition.publishedAt).toLocaleDateString('es-CL', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
