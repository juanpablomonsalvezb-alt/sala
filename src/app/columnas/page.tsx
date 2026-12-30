import { coverAssetId } from '@/lib/special/content'
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { coverObjectPosition } from '@/lib/cover-focus'
import Nav from '@/components/nav'
import { getFounderColumns } from '@/lib/official-content'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Columnas de Founders — Nebbuler',
  description:
    'Análisis y opinión sobre startups LATAM escritos por Nebbuler Oficial: rondas, movimientos y el ecosistema de venture capital de la región.',
  alternates: { canonical: 'https://nebbuler.com/columnas' },
}

const FILTROS = [
  { value: undefined, label: 'Todas', href: '/columnas' },
  { value: 'analisis', label: 'Análisis', href: '/columnas?tipo=analisis' },
  { value: 'opinion', label: 'Opinión', href: '/columnas?tipo=opinion' },
] as const

export default async function ColumnasPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>
}) {
  const { tipo } = await searchParams
  const kind = tipo === 'opinion' || tipo === 'analisis' ? tipo : undefined
  const columns = await getFounderColumns(30, kind)

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />
      <header className="border-b border-[#111] bg-[#FAFAFA]">
        <div className="max-w-5xl mx-auto px-6 py-14">
          <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-3">
            Nebbuler Oficial
          </p>
          <h1 className="font-serif font-bold text-[clamp(32px,5vw,56px)] leading-[1.1] tracking-[-0.02em]">
            Columnas de Founders.
          </h1>
          <p className="mt-4 text-[15px] text-[#555] max-w-xl leading-relaxed">
            Análisis y opinión sobre el ecosistema de startups de América Latina.
          </p>
          <nav className="mt-8 flex gap-2" aria-label="Filtrar columnas">
            {FILTROS.map((f) => {
              const active = f.value === kind
              return (
                <Link
                  key={f.label}
                  href={f.href}
                  aria-current={active ? 'page' : undefined}
                  className={`px-4 py-2 text-[11px] font-bold uppercase tracking-[0.08em] border border-[#111] transition-colors ${
                    active ? 'bg-[#111] text-white' : 'bg-white text-[#111] hover:bg-[#111] hover:text-white'
                  }`}
                >
                  {f.label}
                </Link>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-14">
        {columns.length === 0 ? (
          <p className="text-[14px] text-[#767676]">
            {kind === 'opinion'
              ? 'Todavía no hay columnas de opinión publicadas.'
              : 'Todavía no hay columnas publicadas.'}
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-[#E0E0E0]">
            {columns.map((column) => (
              <Link
                key={column.id}
                href={`/${column.creatorSlug}/${column.slug}`}
                className="group py-8 first:pt-0 flex gap-6 items-start"
              >
                {column.coverImageUrl && (
                  <div className="relative w-32 aspect-[4/3] shrink-0 overflow-hidden border border-[#E0E0E0] hidden sm:block">
                    <Image
                      src={column.coverImageUrl}
                      unoptimized={!!coverAssetId(column.coverImageUrl)}
                      alt={column.title}
                      fill
                      className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      style={coverObjectPosition(column.coverFocusX, column.coverFocusY)}
                      sizes="128px"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p
                    className={`mb-2 text-[9px] font-bold uppercase tracking-[0.2em] ${
                      column.columnKind === 'opinion' ? 'text-[#FF4F00]' : 'text-[#767676]'
                    }`}
                  >
                    {column.columnKind === 'opinion' ? 'Opinión' : 'Análisis'}
                  </p>
                  <h2 className="font-serif font-bold text-[22px] leading-tight text-[#111] group-hover:text-[#FF4F00] transition-colors">
                    {column.title}
                  </h2>
                  {column.excerpt && (
                    <p className="mt-2 text-[14px] text-[#555] leading-relaxed line-clamp-2">
                      {column.excerpt}
                    </p>
                  )}
                  <p className="mt-2 text-[11px] text-[#767676] uppercase tracking-[0.08em]">
                    {new Date(column.publishedAt).toLocaleDateString('es-CL', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                    {' · '}
                    {column.readTimeMinutes} min de lectura
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
