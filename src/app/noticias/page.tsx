import type { Metadata } from 'next'
import Link from 'next/link'
import Nav from '@/components/nav'
import { getOfficialPosts } from '@/lib/official-content'

export const revalidate = 1800

export const metadata: Metadata = {
  title: 'Noticias recientes — Nebbuler',
  description: 'El feed completo de Nebbuler Oficial: columnas y ediciones de la Revista, en orden cronológico.',
  alternates: { canonical: 'https://nebbuler.com/noticias' },
}

export default async function NoticiasPage() {
  const items = await getOfficialPosts(40)

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />
      <header className="border-b border-[#111] bg-[#FAFAFA]">
        <div className="max-w-3xl mx-auto px-6 py-14">
          <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-3">
            Nebbuler Oficial
          </p>
          <h1 className="font-serif font-bold text-[clamp(32px,5vw,56px)] leading-[1.1] tracking-[-0.02em]">
            Noticias recientes.
          </h1>
          <p className="mt-4 text-[15px] text-[#555] max-w-xl leading-relaxed">
            Todo lo publicado por Nebbuler Oficial, columnas y ediciones de la Revista, del más reciente al más antiguo.
          </p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-14">
        {items.length === 0 ? (
          <p className="text-[14px] text-[#767676]">Todavía no hay publicaciones.</p>
        ) : (
          <div className="flex flex-col divide-y divide-[#E0E0E0]">
            {items.map((item) => (
              <Link
                key={item.id}
                href={`/${item.creatorSlug}/${item.slug}`}
                className="group py-6 first:pt-0"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#FF4F00] mb-1.5">
                  {item.postType === 'revista' ? 'Edición de la Revista' : 'Columna'}
                </p>
                <h2 className="font-serif font-bold text-[19px] leading-tight text-[#111] group-hover:text-[#FF4F00] transition-colors">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-[11px] text-[#767676] uppercase tracking-[0.08em]">
                  {new Date(item.publishedAt).toLocaleDateString('es-CL', {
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
