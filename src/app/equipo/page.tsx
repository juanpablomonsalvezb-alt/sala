import type { Metadata } from 'next'
import { FounderSubscribeForm } from './founder-subscribe-form'
import Link from 'next/link'
import Nav from '@/components/nav'
import { NEBBULER_POSTS } from '@/data/nebbuler-posts'

export const metadata: Metadata = {
  title: 'Construyendo Nebbuler · Build in Public en LATAM',
  description:
    'El equipo de Nebbuler publica 2 veces por semana sobre el proceso de construir un medio de startups en LATAM. Métricas reales, decisiones de producto, errores y aprendizajes.',
  openGraph: {
    title: 'Construyendo Nebbuler · Build in Public en LATAM',
    description:
      'El equipo de Nebbuler publica 2 veces por semana: métricas reales, decisiones de producto, errores y aprendizajes.',
    url: 'https://nebbuler.com/equipo',
  },
}

const POSTS = NEBBULER_POSTS

export default function NebbulerPage() {
  return (
    <>
      <Nav />
      <main className="flex-1">
        <div className="max-w-2xl mx-auto px-6 py-12">
          {/* Cabecera del creador */}
          <div className="flex items-start gap-4 mb-8">
            <div className="w-14 h-14 rounded-full bg-[#FF4F00] flex items-center justify-center flex-shrink-0">
              <span className="font-serif text-[22px] font-bold text-white leading-none">N</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h1 className="font-serif text-[22px] font-bold text-[#121212] leading-tight">
                  Equipo Nebbuler
                </h1>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#FF4F00] rounded text-white font-sans text-[9px] uppercase tracking-[0.08em] font-semibold">
                  Oficial
                </span>
              </div>
              <p className="font-sans text-[11px] uppercase tracking-[0.08em] text-[#999]">
                CONSTRUYENDO EN PÚBLICO
              </p>
            </div>
          </div>

          {/* Bio */}
          <p className="font-sans text-[14px] text-[#444] leading-relaxed mb-4">
            El equipo detrás de Nebbuler. Publicamos 2 veces por semana sobre el proceso de
            construir un medio de startups en LATAM: métricas reales,
            decisiones de producto, errores y aprendizajes.
          </p>

          {/* Stats */}
          <div className="flex items-center gap-3 mb-8">
            <span className="font-sans text-[12px] text-[#666]">{NEBBULER_POSTS.length} publicaciones</span>
            <span className="text-[#DEDEDE]">·</span>
            <span className="font-sans text-[12px] text-[#666]">Desde mayo 2026</span>
            <span className="text-[#DEDEDE]">·</span>
            <span className="font-sans text-[12px] text-[#999]">2× por semana</span>
          </div>

          <div className="h-px bg-[#DEDEDE] mb-8" />

          {/* Lista de posts */}
          <section className="space-y-6 mb-12">
            <h2 className="font-sans text-[11px] uppercase tracking-[0.1em] text-[#999]">
              Publicaciones recientes
            </h2>
            {POSTS.map((post) => (
              <Link key={post.id} href={`/equipo/${post.slug}`} className="block group">
              <article className="border border-[#DEDEDE] bg-white p-5 hover:border-[#FF4F00] transition-colors">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="font-serif text-[16px] font-bold text-[#121212] leading-snug flex-1 group-hover:text-[#FF4F00] transition-colors">
                    {post.title}
                  </h3>
                  <span className="inline-flex items-center px-2 py-0.5 bg-[#F0FFF4] border border-[#BBEECC] font-sans text-[9px] uppercase tracking-[0.06em] text-[#2A7A47] font-semibold whitespace-nowrap flex-shrink-0">
                    Gratuito
                  </span>
                </div>
                <time dateTime={post.isoDate} className="block font-sans text-[11px] text-[#999] mb-3">
                  {post.date} · {post.readingTime} min de lectura
                </time>
                <p className="font-sans text-[13px] text-[#555] leading-relaxed">{post.excerpt}</p>
              </article>
              </Link>
            ))}
          </section>

          <div className="h-px bg-[#DEDEDE] mb-8" />

          {/* Formulario de suscripción */}
          <section className="mb-10">
            <h2 className="font-serif text-[20px] font-bold text-[#121212] mb-1">
              Suscríbete gratis
            </h2>
            <p className="font-sans text-[13px] text-[#666] mb-5">
              Recibe cada publicación directo en tu correo. Sin spam.
            </p>
            <FounderSubscribeForm />
          </section>

          {/* CTA para founders */}
          <div className="border border-[#DEDEDE] bg-[#F7F7F7] rounded p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-serif text-[15px] font-bold text-[#121212] mb-0.5">
                ¿Estás construyendo una startup?
              </p>
              <p className="font-sans text-[12px] text-[#666]">
                Postula a Nebbuler Fundadores y gana visibilidad en el ecosistema LATAM.
              </p>
            </div>
            <Link
              href="/fundadores/postular"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#121212] text-white rounded font-sans text-[12px] font-semibold uppercase tracking-[0.06em] hover:bg-[#333] transition-colors duration-150 whitespace-nowrap"
            >
              Postular mi startup →
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}
