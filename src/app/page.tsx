// Server Component — sin "use client".
// El H1 principal se renderiza directo en el servidor para LCP óptimo.
// Los islands interactivos (animaciones, ticker, FAQ) se cargan como Client Components
// importados con next/dynamic donde aplica ssr: false para los más pesados.

import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { coverObjectPosition } from "@/lib/cover-focus";
import { HomeTicker } from "@/components/home-ticker";
import { SocialProofCounter } from "@/components/social-proof-counter";
import SubscribeWidget from "@/components/newsletter/SubscribeWidget"
import Nav from "@/components/nav"
import { NebbulerWordmark } from "@/components/nebbuler-wordmark"
import { getFounderColumns, getRevistaEditions } from "@/lib/official-content"
import { getRadarDeals } from "@/lib/radar"
import { getRadarStats } from "@/lib/ticker"
import { getSemilleroProjects } from "@/lib/semillero"
import SemilleroCard from "@/app/radar/semillero/_card"
import { HeroAuthButtons } from "@/components/auth-nav-actions"
import { HumanBadge } from "@/components/human-badge"

/* ─── Page (Server Component) ───────────────────────────────────────────── */

export default async function Home() {
  // Primera Plana: solo columnas. La Revista ya tiene su propio recuadro
  // destacado ("Edición #N") más abajo — mostrarla también acá arriba
  // duplicaba el contenido y, al ser la imagen de una página de PDF, se veía
  // recortada en esta caja horizontal.
  const officialPosts = await getFounderColumns(4)
  const radarDeals = await getRadarDeals(4)
  const radarStats = await getRadarStats()
  const semillero = await getSemilleroProjects(3)
  const revistaEditions = await getRevistaEditions(500)
  const latestEdition = revistaEditions[0] ?? null
  const editionNumber = revistaEditions.length

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">

      {/* ── TOP TICKER — Client Island (useState + setInterval) ─────────── */}
      <HomeTicker />

      {/* ── NAV — compartido con el resto del sitio ──────────────────────── */}
      <Nav />

      {/* ── HERO — La Semana en Startups LATAM + Radar + Revista ─────────── */}
      <section className="border-b border-[#111]">
        <div className="max-w-7xl mx-auto px-6 py-10 grid lg:grid-cols-[1.4fr_1fr] gap-12">

          {/* Columna izquierda — titular, radar, CTAs */}
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-3 flex items-center gap-1.5">
              🔖 Nebbuler Oficial
            </p>
            <h1 className="font-serif font-bold text-[clamp(32px,4.8vw,64px)] leading-[1.08] tracking-[-0.02em] mb-5">
              La Semana en Startups{" "}
              <span style={{ backgroundColor: '#FF4F00', color: '#fff', padding: '0 6px 2px', display: 'inline' }}>
                LATAM
              </span>
            </h1>
            <p className="text-[16px] text-[#444] leading-relaxed max-w-lg mb-7">
              Rondas, movimientos y análisis de las startups que están transformando la región.
            </p>

            {radarDeals.length > 0 && (
              <div className="grid grid-cols-2 border border-[#111] mb-6">
                {radarDeals.map((deal, i) => (
                  <div
                    key={deal.id}
                    className={`p-4 ${i % 2 === 0 ? 'border-r' : ''} ${i < radarDeals.length - 2 ? 'border-b' : ''} border-[#111]`}
                  >
                    <div className="flex items-center gap-2">
                      {deal.logoUrl && (
                        <Image src={deal.logoUrl} alt="" width={18} height={18} className="object-contain shrink-0" />
                      )}
                      <p className="text-[14px] font-bold text-[#111]">{deal.startupName}</p>
                    </div>
                    <p className="mt-1.5 text-[13px] text-[#111]">
                      {deal.flagEmoji} {deal.countryName} · {deal.amountLabel}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.06em] text-[#767676]">
                      {deal.stage}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {radarStats.length > 0 && (
              <dl className="flex flex-wrap gap-x-8 gap-y-2 mb-6 -mt-2">
                {radarStats.map((s) => (
                  <div key={s.label} className="flex items-baseline gap-2">
                    <dd className="font-serif text-[22px] font-bold text-[#111] leading-none">{s.value}</dd>
                    <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#767676]">{s.label}</dt>
                  </div>
                ))}
              </dl>
            )}

            <div className="flex flex-wrap gap-3 mb-5">
              <Link
                href="/radar"
                className="bg-[#FF4F00] text-white px-5 py-3 text-[12px] font-bold uppercase tracking-[0.04em] hover:bg-[#D43D00] transition-colors"
              >
                Explorar el Radar →
              </Link>
              <HeroAuthButtons />
            </div>

            <p className="mt-4 text-[11px] text-[#767676] flex flex-wrap items-center gap-x-1.5 gap-y-1">
              Busca el sello
              <HumanBadge className="border border-[#DEDEDE] px-1.5 py-0.5" />
              en los autores verificados.
            </p>

            <div className="mt-4 flex">
              <SocialProofCounter />
            </div>

            {/* Última columna — balancea la altura contra la caja de la Revista */}
            {officialPosts.length > 0 && (
              <Link
                href={`/${officialPosts[0].creatorSlug}/${officialPosts[0].slug}`}
                className="group mt-8 border border-[#111] p-5 flex gap-4 items-center"
              >
                {officialPosts[0].coverImageUrl && (
                  <div className="relative w-24 aspect-[4/3] shrink-0 overflow-hidden border border-[#E0E0E0]">
                    <Image
                      src={officialPosts[0].coverImageUrl}
                      alt={officialPosts[0].title}
                      fill
                      className="object-cover"
                      style={coverObjectPosition(officialPosts[0].coverFocusX, officialPosts[0].coverFocusY)}
                      sizes="96px"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#FF4F00] mb-1.5">
                    Última columna
                  </p>
                  <h3 className="font-serif font-bold text-[16px] leading-tight text-[#111] group-hover:text-[#FF4F00] transition-colors">
                    {officialPosts[0].title}
                  </h3>
                  <p className="mt-1 text-[10px] text-[#767676] uppercase tracking-[0.06em]">
                    {officialPosts[0].creatorName}
                    {officialPosts[0].category && ` · ${officialPosts[0].category}`}
                  </p>
                </div>
              </Link>
            )}
          </div>

          {/* Columna derecha — última edición de la Revista */}
          <div>
            {latestEdition ? (
              <Link href={`/${latestEdition.creatorSlug}/${latestEdition.slug}`} className="group block border border-[#111]">
                <div className="px-4 py-2.5 bg-[#111] text-white text-[11px] font-bold uppercase tracking-[0.1em] text-center">
                  Edición #{String(editionNumber).padStart(2, '0')}
                </div>
                <div className="relative aspect-[4/5] bg-[#FAFAFA] overflow-hidden">
                  {latestEdition.coverImageUrl ? (
                    <Image
                      src={latestEdition.coverImageUrl}
                      alt={latestEdition.title}
                      fill
                      className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      style={coverObjectPosition(latestEdition.coverFocusX, latestEdition.coverFocusY)}
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      priority
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
                      <span className="font-serif font-bold text-[28px] leading-tight text-[#111]">
                        {latestEdition.title}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  {latestEdition.excerpt && (
                    <p className="text-[13px] text-[#555] leading-relaxed line-clamp-3 mb-4">
                      {latestEdition.excerpt}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <span className="flex-1 text-center bg-[#111] text-white text-[11px] font-bold uppercase tracking-[0.06em] py-2.5 group-hover:bg-[#333] transition-colors">
                      Leer en web →
                    </span>
                    <span className="flex-1 text-center bg-[#FF4F00] text-white text-[11px] font-bold uppercase tracking-[0.06em] py-2.5 group-hover:bg-[#D43D00] transition-colors">
                      Modo Revista 📖
                    </span>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="border border-[#111] p-8 text-center">
                <p className="text-[13px] text-[#767676]">
                  La primera edición de la Revista llega este fin de semana.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── COLUMNAS — en orden de aparición, debajo del hero ───────────── */}
      {officialPosts.length > 0 && (
        <section className="border-b border-[#E0E0E0] bg-[#FAFAFA]">
          <div className="max-w-7xl mx-auto px-6 py-10">
            <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-5">
              Nebbuler Oficial · Columnas
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {officialPosts.map((post) => (
                <Link key={post.id} href={`/${post.creatorSlug}/${post.slug}`} className="group">
                  {post.coverImageUrl && (
                    <div className="relative aspect-[4/3] mb-3 overflow-hidden border border-[#E0E0E0]">
                      <Image
                        src={post.coverImageUrl}
                        alt={post.title}
                        fill
                        className="object-cover group-hover:scale-[1.04] transition-transform duration-500"
                        style={coverObjectPosition(post.coverFocusX, post.coverFocusY)}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    </div>
                  )}
                  <h3 className="font-serif font-bold text-[17px] leading-tight text-[#111] group-hover:text-[#FF4F00] transition-colors">
                    {post.title}
                  </h3>
                  <p className="mt-1.5 text-[10px] text-[#767676] uppercase tracking-[0.06em]">
                    {post.creatorName}
                    {post.category && ` · ${post.category}`}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── SEMILLERO — proyectos que apenas empiezan; oculto si no hay ──── */}
      {semillero.length > 0 && (
        <section className="relative overflow-hidden border-b border-[#121212] bg-[#FFF3EA]">
          <span
            aria-hidden
            className="pointer-events-none select-none absolute -top-6 right-4 sm:right-10 font-serif font-bold leading-none text-[120px] sm:text-[220px] text-transparent"
            style={{ WebkitTextStroke: '1.5px rgba(255,79,0,0.28)' }}
          >
            semilla
          </span>
          <div className="relative max-w-7xl mx-auto px-6 py-16 sm:py-20">
            <p className="inline-flex items-center gap-2 text-[10px] font-sans font-bold tracking-[0.2em] uppercase text-white bg-[#FF4F00] px-2.5 py-1 mb-5">
              <span aria-hidden>❋</span> Semillero
            </p>
            <h2 className="font-serif text-4xl sm:text-6xl font-bold leading-[1.02] text-[#121212] max-w-3xl">
              Antes de la ronda,<br />
              <span className="italic text-[#FF4F00]">está la idea.</span>
            </h2>
            <p className="mt-5 text-[16px] text-[#444] max-w-xl leading-relaxed">
              Startups de LATAM que apenas empiezan, elegidas a mano. Descúbrelas antes que el resto.
            </p>
            <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {semillero.map((p, i) => <SemilleroCard key={p.id} p={p} index={i + 1} />)}
            </div>
            <Link
              href="/radar/semillero"
              className="mt-10 inline-block text-[12px] font-bold uppercase tracking-[0.08em] text-white bg-[#121212] px-6 py-3 hover:bg-[#FF4F00] transition-colors"
            >
              Ver todo el Semillero →
            </Link>
          </div>
        </section>
      )}

      {/* ── POSTULAR FUNDADOR — entre columnas y Startups LATAM ─────────── */}
      <section className="relative overflow-hidden bg-[#121212] text-white py-20 sm:py-28">
        {/* Transición: la sección clara se funde en la oscura, sin corte seco */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 z-0"
          style={{ background: "linear-gradient(to bottom, #FAFAFA 0%, #121212 100%)" }}
        />
        {/* Halos de color: decoración pura, no llevan contenido */}
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 -right-32 w-[28rem] h-[28rem] rounded-full bg-[#FF4F00]/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 w-[22rem] h-[22rem] rounded-full bg-[#FF4F00]/10 blur-3xl" />

        <div className="relative max-w-5xl mx-auto px-6 grid gap-14 md:grid-cols-[1.1fr_1fr] md:items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-6">
              <span className="w-6 h-[2px] bg-[#FF4F00]" />
              Para fundadores
            </p>
            <h2 className="font-serif font-bold text-white text-[clamp(34px,4.8vw,60px)] leading-[1.08] tracking-[-0.02em]">
              ¿Tienes una startup o una{' '}
              <span style={{ backgroundColor: '#FF4F00', color: '#fff', padding: '0 8px 2px', display: 'inline' }}>
                idea innovadora
              </span>
              ?
            </h2>
            <p className="mt-6 text-[17px] text-[#BBBBBB] leading-relaxed max-w-md">
              Cuéntanos qué estás construyendo. Revisamos cada caso con calma y, si encaja,
              te escribimos para conocerte mejor.
            </p>
            <Link
              href="/fundadores/postular"
              className="group mt-9 inline-flex items-center gap-4 bg-[#FF4F00] text-white text-[16px] font-semibold pl-7 pr-5 py-4 hover:bg-white hover:text-[#121212] transition-colors duration-300"
            >
              Postular mi startup
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-1.5">→</span>
            </Link>
            <p className="mt-4 text-[12px] text-[#777]">
              Postular es gratis. No todas las postulaciones avanzan.
            </p>
          </div>

          <ul className="grid gap-3">
            {[
              { n: '01', t: 'Visibilidad', d: 'Tu proyecto puede aparecer en Nebbuler frente a fundadores, VCs y operadores de LATAM.' },
              { n: '02', t: 'Herramientas', d: 'Recursos prácticos para validar tu idea, crecer y prepararte para levantar capital.' },
              { n: '03', t: 'Asesoría', d: 'Conversaciones directas con el equipo para destrabar las decisiones que más pesan.' },
            ].map((item) => (
              <li
                key={item.n}
                className="group flex gap-5 border border-[#3A3A3A] bg-[#232323] p-6 hover:border-[#FF4F00] transition-colors duration-300"
              >
                <span className="font-serif font-bold text-[30px] leading-none text-[#FF4F00] shrink-0">{item.n}</span>
                <div>
                  <h3 className="font-serif font-bold text-white text-[20px] leading-tight mb-1.5">{item.t}</h3>
                  <p className="text-[14px] text-[#AAAAAA] leading-relaxed">{item.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── NEWSLETTER ──────────────────────────────────────────────────── */}
      <section id="newsletter" className="bg-white py-16 border-t border-gray-100 scroll-mt-20">
        <div className="max-w-xl mx-auto px-6">
          <SubscribeWidget
            title="Startups LATAM, cada semana"
            description="Rondas, research y fundadores que deberías conocer. Sin spam. Baja cuando quieras."
            ctaLabel="Suscribirme gratis"
          />
        </div>
      </section>

      {/* ── HERRAMIENTAS GRATUITAS ─────────────────────────────────────── */}
      <section className="border-t border-[#E0E0E0] py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-baseline justify-between mb-10">
            <div>
              <p className="text-[10px] font-sans font-bold tracking-[0.2em] uppercase text-[#FF4F00] mb-1">Acceso libre</p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#121212]">Herramientas gratuitas</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[#DEDEDE]">
            {([
              {
                tag: "VIRAL",
                title: "¿Cuánto te quitan?",
                desc: "Descubre cuánto cobran las plataformas por tu trabajo. Compara y decide dónde publicar.",
                href: "/cuanto-te-quitan",
                cta: "Calcular →",
              },
              {
                tag: "DATOS",
                title: "Salarios LATAM",
                desc: "Rangos salariales por profesión y país en toda América Latina. Datos actualizados.",
                href: "/salario",
                cta: "Consultar →",
              },
            ] as { tag: string; title: string; desc: string; href: string; cta: string; external?: boolean }[]).map((tool) => (
              <div key={tool.title} className="bg-white p-6 flex flex-col">
                <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#FF4F00] mb-3">{tool.tag}</p>
                <h3 className="font-serif text-lg font-bold text-[#121212] mb-2 leading-tight">{tool.title}</h3>
                <p className="text-[12px] text-[#666] leading-relaxed mb-5 flex-1">{tool.desc}</p>
                {tool.external ? (
                  <a
                    href={tool.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#FF4F00] hover:text-[#D43D00] transition-colors border-t border-[#DEDEDE] pt-4"
                  >
                    {tool.cta}
                  </a>
                ) : (
                  <Link
                    href={tool.href}
                    className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#FF4F00] hover:text-[#D43D00] transition-colors border-t border-[#DEDEDE] pt-4"
                  >
                    {tool.cta}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── INSTALAR COMO APP ───────────────────────────────────────────── */}
      <section className="border-t border-[#E0E0E0] py-16 bg-[#F8F7F5]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-center gap-10">

            {/* QR */}
            <div className="flex-shrink-0 flex flex-col items-center gap-3">
              <div className="bg-white border border-[#E0E0E0] p-4 shadow-sm">
                <Image src="/nebbuler-qr.svg" alt="QR para instalar Nebbuler" width={120} height={120} />
              </div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999]">Apunta tu cámara aquí</p>
            </div>

            {/* Texto + instrucciones */}
            <div className="flex-1 text-center sm:text-left">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#FF4F00] mb-3">Acceso instantáneo</p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#111] mb-4">
                Nebbuler en tu pantalla de inicio
              </h2>
              <p className="text-sm text-[#555] mb-6 leading-relaxed">
                Sin ir al App Store. Escanea el código con tu cámara y agrégala directamente desde el navegador.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                {/* iOS */}
                <div className="flex-1 bg-white border border-[#E0E0E0] p-4">
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999] mb-3">iPhone / iPad</p>
                  <ol className="space-y-2">
                    {["Abre nebbuler.com en Safari", "Toca el ícono compartir ⎙", "Selecciona «Agregar a inicio»", "Toca «Agregar»"].map((step, i) => (
                      <li key={i} className="flex items-start gap-2 text-[11px] text-[#444]">
                        <span className="font-bold text-[#FF4F00] shrink-0">{i + 1}.</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Android */}
                <div className="flex-1 bg-white border border-[#E0E0E0] p-4">
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#999] mb-3">Android</p>
                  <ol className="space-y-2">
                    {["Abre nebbuler.com en Chrome", "Toca el menú ⋮ arriba a la derecha", "Selecciona «Agregar a pantalla»", "Confirma tocando «Instalar»"].map((step, i) => (
                      <li key={i} className="flex items-start gap-2 text-[11px] text-[#444]">
                        <span className="font-bold text-[#FF4F00] shrink-0">{i + 1}.</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER — estático, servidor ─────────────────────────────────── */}
      <footer className="bg-[#0A0A0A] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <NebbulerWordmark size={18} variant="light" />
              </div>
              <p className="text-[12px] text-white/35 leading-[1.75] max-w-[160px]">
                El venture capital que antes no se contaba.
              </p>
            </div>
            {([
              { title: "Explorar", links: [
                { label: "Columnas de Founders", href: "/columnas" },
                { label: "La Revista",    href: "/revista" },
                { label: "Radar de Startups", href: "/radar" },
                { label: "Noticias recientes", href: "/noticias" },
                { label: "Directorio",    href: "/directorio" },
                { label: "Observatorio",  href: "/observatorio" },
                { label: "Glosario",      href: "/glosario" },
              ]},
              { title: "Herramientas", links: [
                { label: "¿Cuánto te quitan?",   href: "/cuanto-te-quitan" },
                { label: "Pulse",                 href: "/pulse" },
                { label: "Ranking",               href: "/leaderboard" },
                { label: "Salarios LATAM",        href: "/salario" },
              ]},
              { title: "Empresa", links: [
                { label: "Sobre Nebbuler", href: "/sobre" },
                { label: "Contacto",       href: "/contacto" },
                { label: "Términos",       href: "/terminos" },
                { label: "Privacidad",     href: "/privacidad" },
              ]},
            ] as { title: string; links: { label: string; href: string }[] }[]).map(({ title, links }) => (
              <div key={title}>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/35 mb-4">
                  {title}
                </p>
                <div className="space-y-2.5">
                  {links.map(({ label, href }) => (
                    href.startsWith('mailto:') || href.startsWith('https://') ? (
                      <a
                        key={label}
                        href={href}
                        target={href.startsWith('https://') ? '_blank' : undefined}
                        rel={href.startsWith('https://') ? 'noopener noreferrer' : undefined}
                        className="block text-[12px] text-white/25 hover:text-white/60 transition-colors"
                      >
                        {label}
                      </a>
                    ) : (
                      <Link
                        key={label}
                        href={href}
                        className="block text-[12px] text-white/25 hover:text-white/60 transition-colors"
                      >
                        {label}
                      </Link>
                    )
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-6 flex items-center justify-between flex-wrap gap-4">
            <p className="text-[9px] text-white/20 uppercase tracking-[0.12em]">© 2026 Nebbuler</p>

            {/* QR para instalar como app — imagen estática, sin JS */}
            <div className="hidden sm:flex items-center gap-3">
              <div>
                <p className="text-[9px] text-white/40 uppercase tracking-[0.14em] mb-0.5">Instala la app</p>
                <p className="text-[8px] text-white/20">Escanea con tu móvil</p>
              </div>
              <Image src="/nebbuler-qr.svg" alt="Instala Nebbuler como app" width={52} height={52} className="opacity-70 hover:opacity-100 transition-opacity" />
            </div>

            <a
              href="mailto:hello@nebbuler.com"
              className="text-[9px] text-white/20 hover:text-white/55 transition-colors uppercase tracking-[0.12em]"
            >
              hello@nebbuler.com
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ─── Helpers server-side ────────────────────────────────────────────────── */

// Versión server-safe de LineShadowText: emite HTML estático con las mismas
// clases CSS que el componente original, sin necesitar hydration para mostrar
// el texto. Las animaciones CSS (after:animate-line-shadow) funcionan igual.
function LineShadowTextServer({
  children,
  shadowColor,
}: {
  children: string;
  shadowColor: string;
}) {
  return (
    <span
      data-text={children}
      style={{ "--shadow-color": shadowColor } as CSSProperties}
      className="relative z-0 inline-flex after:absolute after:top-[0.04em] after:left-[0.04em] after:content-[attr(data-text)] after:bg-[linear-gradient(45deg,transparent_45%,var(--shadow-color)_45%,var(--shadow-color)_55%,transparent_0)] after:-z-10 after:bg-size-[0.06em_0.06em] after:bg-clip-text after:text-transparent after:animate-line-shadow"
    >
      {children}
    </span>
  );
}
