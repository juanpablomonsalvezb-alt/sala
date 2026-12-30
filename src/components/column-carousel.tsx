'use client'

// Carrusel de columnas de la Primera Plana. Toma el formato de tarjeta de
// los portales de noticias corporativos (imagen arriba, título, bajada y un
// enlace de acción al pie, con la tarjeta siguiente asomando por el borde)
// y lo pasa al lenguaje de Nebbuler: fondo claro, filete negro, serif y
// naranja como único acento. La opinión del fundador se distingue con su
// firma y un filete naranja arriba; el análisis lleva solo la etiqueta.

import { coverAssetId } from '@/lib/special/content'
import { useRef, useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { coverObjectPosition } from '@/lib/cover-focus'
import type { OfficialPost } from '@/lib/official-content'

type Props = {
  posts: OfficialPost[]
  founderName: string
  founderInitials: string
  founderPhoto: string | null
}

export function ColumnCarousel({ posts, founderName, founderInitials, founderPhoto }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    setCanPrev(el.scrollLeft > 4)
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    update()
    const el = track.current
    if (!el) return
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update])

  const scrollBy = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('[data-card]')
    const step = card ? card.offsetWidth + 24 : el.clientWidth * 0.8
    el.scrollBy({ left: dir * step, behavior: 'smooth' })
  }

  return (
    <div className="relative">
      {(canPrev || canNext) && (
        <div className="hidden sm:flex absolute -top-14 right-0 gap-2">
          <ArrowButton label="Anterior" disabled={!canPrev} onClick={() => scrollBy(-1)}>←</ArrowButton>
          <ArrowButton label="Siguiente" disabled={!canNext} onClick={() => scrollBy(1)}>→</ArrowButton>
        </div>
      )}

      <div
        ref={track}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth scroll-pl-6 pt-1 pb-4 -mx-6 px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {posts.map((post, i) => {
          const isOpinion = post.columnKind === 'opinion'
          return (
            <Link
              key={post.id}
              data-card
              href={`/${post.creatorSlug}/${post.slug}`}
              className={`group snap-start shrink-0 w-[85%] sm:w-[calc((100%-24px)/1.6)] lg:w-[calc((100%-48px)/2.45)] flex flex-col bg-white border border-[#111] ${
                isOpinion ? 'border-t-[4px] border-t-[#FF4F00]' : ''
              }`}
            >
              <div className="relative aspect-[16/9] overflow-hidden border-b border-[#111] bg-[#EDEAE5]">
                {post.coverImageUrl ? (
                  <Image
                    src={post.coverImageUrl}
                      unoptimized={!!coverAssetId(post.coverImageUrl)}
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                    style={coverObjectPosition(post.coverFocusX, post.coverFocusY)}
                    sizes="(max-width: 640px) 85vw, (max-width: 1024px) 60vw, 40vw"
                    priority={i < 2}
                  />
                ) : (
                  isOpinion ? (
                    // Opinión sin portada: la tarjeta lleva la firma como imagen.
                    <div className="absolute inset-0 bg-[#111] flex flex-col justify-end p-6">
                      <span className="font-serif font-bold text-[80px] leading-[0.6] text-[#FF4F00] mb-2">“</span>
                      <span className="font-serif text-[22px] text-white leading-tight">
                        {founderName}
                        <span className="block mt-1 font-sans text-[10px] uppercase tracking-[0.2em] text-white/60">
                          Columna de opinión
                        </span>
                      </span>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-end p-5">
                      <span className="font-serif font-bold text-[64px] leading-none text-[#111]/10">N</span>
                    </div>
                  )
                )}
                <span
                  className={`absolute top-3 left-3 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.2em] ${
                    isOpinion ? 'bg-[#FF4F00] text-white' : 'bg-[#111] text-white'
                  }`}
                >
                  {isOpinion ? 'Opinión' : 'Análisis'}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3
                  className={`font-serif font-bold text-[19px] sm:text-[21px] leading-[1.2] text-[#111] underline decoration-transparent decoration-1 underline-offset-[5px] group-hover:decoration-[#111] transition-[text-decoration-color] duration-300 ${
                    isOpinion ? 'italic' : ''
                  }`}
                >
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p className="mt-3 text-[14px] leading-relaxed text-[#555] line-clamp-3">{post.excerpt}</p>
                )}

                <div className="mt-auto pt-5 flex items-center justify-between gap-4">
                  {isOpinion ? (
                    <span className="flex items-center gap-2 min-w-0">
                      {founderPhoto ? (
                        <Image
                          src={founderPhoto}
                          alt=""
                          width={24}
                          height={24}
                          className="rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <span className="w-6 h-6 rounded-full bg-[#111] text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                          {founderInitials}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block text-[11px] font-semibold text-[#111] truncate">{founderName}</span>
                        <time dateTime={post.publishedAt} className="block text-[10px] uppercase tracking-[0.08em] text-[#767676]">
                          {formatDate(post.publishedAt)}
                        </time>
                      </span>
                    </span>
                  ) : (
                    <span className="text-[10px] uppercase tracking-[0.08em] text-[#767676]">
                      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                      {' · '}
                      {post.readTimeMinutes} min
                    </span>
                  )}
                  <span className="shrink-0 text-[12px] font-bold text-[#FF4F00] group-hover:translate-x-0.5 transition-transform">
                    {isOpinion ? 'Leer la columna →' : 'Leer el análisis →'}
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

// Zona horaria fija: el servidor y el navegador deben imprimir la misma fecha
// (si no, React marca error de hidratación cerca de medianoche).
const dateFormat = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Santiago',
})
function formatDate(iso: string) {
  return dateFormat.format(new Date(iso)).replace('.', '')
}

function ArrowButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="w-10 h-10 border border-[#111] bg-white text-[#111] text-[16px] flex items-center justify-center hover:bg-[#111] hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none"
    >
      {children}
    </button>
  )
}
