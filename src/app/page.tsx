// Server Component — sin "use client".
// El H1 principal se renderiza directo en el servidor para LCP óptimo.
// Los islands interactivos (animaciones, ticker, FAQ) se cargan como Client Components
// importados con next/dynamic donde aplica ssr: false para los más pesados.

import Link from "next/link";
import Image from "next/image";
import { coverObjectPosition } from "@/lib/cover-focus";
import SubscribeWidget from "@/components/newsletter/SubscribeWidget"
import Nav from "@/components/nav"
import { NebbulerWordmark } from "@/components/nebbuler-wordmark"
import { PolaroidSticker } from "@/components/polaroid-sticker"
import { ArticulosArtwork, RondasArtwork, SemilleroArtwork, PatrocinioArtwork } from "@/components/polaroid-artwork"
import { getFounderColumns } from "@/lib/official-content"
import { getRadarDeals } from "@/lib/radar"
import { getSemilleroProjects, stageLabel, SEMILLERO_STAGES, STAGE_BOTANY } from "@/lib/semillero"
import SemilleroCard from "@/app/radar/semillero/_card"
import { StageGlyph } from "@/components/semillero/ornaments"
import { HumanBadge } from "@/components/human-badge"
import { getFounder } from "@/lib/founder-server"

/* ─── Fecha del hero — se calcula a mano (sin Intl) para que el formato
   coincida con design/refs/home-reference.html sin depender del locale ICU
   del entorno. ───────────────────────────────────────────────────────── */
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

function formatLongDateEs(d: Date): string {
  const day = DIAS[d.getDay()]
  return `${day.charAt(0).toUpperCase()}${day.slice(1)} ${d.getDate()} de ${MESES_LARGOS[d.getMonth()]} de ${d.getFullYear()}`
}

function formatShortDateEs(iso: string): string {
  const d = new Date(iso)
  return `${d.getDate()} ${MESES_CORTOS[d.getMonth()]} ${d.getFullYear()}`
}

function getISOWeek(d: Date): number {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const dayNum = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

// País · sector · etapa — solo los segmentos que existan, sin inventar.
function metaLine(...parts: (string | null | undefined)[]): string {
  return parts.filter(Boolean).join(' · ')
}

/* ─── Page (Server Component) ───────────────────────────────────────────── */

export default async function Home() {
  const FOUNDER = await getFounder()
  const columnPosts = await getFounderColumns(8)
  const heroDeals = await getRadarDeals(2)
  const semilleroAll = await getSemilleroProjects()
  const featuredProject = semilleroAll.find((p) => p.isFeatured) ?? null
  const semillero = semilleroAll.slice(0, 3)

  // "Artículo de la semana": la opinión más reciente del fundador, o la
  // última columna si todavía no hay ninguna de ese tipo.
  const article = columnPosts.find((p) => p.columnKind === 'opinion') ?? columnPosts[0] ?? null
  // La columna derecha nunca debe alargarse más que "Últimas rondas" (izquierda):
  // su cantidad de ítems queda acotada al largo de heroDeals.
  const otherColumns = columnPosts.filter((p) => p.id !== article?.id).slice(0, heroDeals.length)
  const now = new Date()

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">

      {/* ── NAV — compartido con el resto del sitio (la home trae su propia franja de fecha y su propio logo grande debajo) ── */}
      <Nav showMasthead={false} showLogo={false} />

      {/* ── HERO — logo + franja de fecha + rondas | artículo | columnas ─── */}
      <section
        className="relative overflow-hidden bg-white text-[#0D0D0D]"
        style={{ minHeight: 860 }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-[220px] w-[320px]"
          style={{
            backgroundImage: 'radial-gradient(#0D0D0D 1px, transparent 1.2px)',
            backgroundSize: '16px 16px',
            opacity: 0.07,
            WebkitMaskImage: 'linear-gradient(135deg, #000, transparent 70%)',
            maskImage: 'linear-gradient(135deg, #000, transparent 70%)',
          }}
        />

        <div className="relative text-center px-6 pt-6 pb-4">
          <Link href="/" aria-label="Nebbuler, inicio" className="inline-block">
            <NebbulerWordmark size={48} accentColor="#E8521A" />
          </Link>
        </div>

        <div className="relative max-w-[1120px] mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4 min-h-[34px] border-t border-[#0D0D0D] border-b border-[#0D0D0D]/[0.12] py-2 sm:py-0">
            <span className="font-sans text-[11.5px] text-[#6B6B6B] [font-variant-numeric:tabular-nums] text-center sm:text-left">
              {formatLongDateEs(now)}
            </span>
            <span className="font-serif font-bold text-[14px] inline-flex items-center gap-1.5 whitespace-nowrap justify-self-center">
              La Semana en Startups{" "}
              <span className="bg-sala-accent-dark text-white px-[6px] text-[13px]">LATAM</span>
            </span>
            <span className="font-sans text-[11.5px] text-[#6B6B6B] text-center sm:text-right [font-variant-numeric:tabular-nums]">
              Semana {getISOWeek(now)}
            </span>
          </div>
        </div>

        <main className="relative max-w-[1120px] mx-auto px-6 py-6 flex flex-wrap gap-y-8">

          {heroDeals.length > 0 && (
            <section aria-labelledby="h-rondas" className="flex-1 basis-[240px] min-w-0 pr-7 border-r border-[#0D0D0D]/[0.12] flex flex-col">
              <h2 id="h-rondas" className="m-0 pb-4 border-b border-[#0D0D0D] flex justify-between font-sans text-[10px] font-semibold uppercase tracking-[0.06em] text-[#0D0D0D]">
                <span><span className="text-sala-accent">✱</span>&nbsp; Últimas rondas</span>
                <Link href="/radar" className="text-sala-accent-dark normal-case font-semibold tracking-normal">Radar →</Link>
              </h2>
              {heroDeals.map((deal, i) => (
                <Link
                  key={deal.id}
                  href="/radar"
                  className={`group flex items-start gap-3.5 pt-4 pb-4 ${i < heroDeals.length - 1 ? 'border-b border-[#0D0D0D]/[0.12]' : ''}`}
                >
                  {deal.logoUrl && (
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-[#0D0D0D]/20 bg-white">
                      <Image src={deal.logoUrl} alt="" fill className="object-contain p-1.5" sizes="56px" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-sans text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6B6B6B]">
                      {metaLine(deal.countryName, deal.sector, deal.stage)}
                    </div>
                    <div className="font-serif font-bold text-[15px] leading-[1.3] mt-1 group-hover:text-sala-accent-dark transition-colors">
                      {deal.description ?? deal.startupName}
                    </div>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="font-sans font-bold text-[19px] text-sala-accent [font-variant-numeric:tabular-nums]">
                        {deal.amountLabel}
                      </span>
                      {deal.announcedOn && (
                        <span className="font-sans text-[11px] text-[#6B6B6B] [font-variant-numeric:tabular-nums]">
                          {formatShortDateEs(deal.announcedOn)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </section>
          )}

          {article && (
            <article className="flex-[2] basis-[420px] min-w-0 px-7 flex flex-col">
              <div className="pb-4 border-b border-[#0D0D0D] font-sans text-[10px] font-semibold uppercase tracking-[0.06em] text-[#0D0D0D]">
                <span className="text-sala-accent">✱</span>&nbsp; Artículo de la semana
              </div>
              <Link href={`/${article.creatorSlug}/${article.slug}`} className="group block pt-4">
                {article.coverImageUrl && (
                  <div className="relative aspect-[2/1] rounded-image overflow-hidden bg-[#0D0D0D]">
                    <Image
                      src={article.coverImageUrl}
                      alt={article.title}
                      fill
                      className="object-cover"
                      style={coverObjectPosition(article.coverFocusX, article.coverFocusY)}
                      sizes="(max-width: 1024px) 100vw, 640px"
                      priority
                    />
                  </div>
                )}
                <div className="mt-4 font-sans text-[10px] font-semibold uppercase tracking-[0.06em] text-sala-accent-dark">
                  {article.category ?? (article.columnKind === 'opinion' ? 'Opinión' : 'Análisis')}
                </div>
                <h1 className="font-serif font-bold text-[28px] leading-[1.2] tracking-[-0.01em] mt-1.5 group-hover:text-sala-accent-dark transition-colors">
                  {article.title}
                </h1>
              </Link>
              {article.excerpt && (
                <p className="mt-3 font-sans text-[14px] leading-[1.6] text-[#4A4A4A] max-w-[32rem]">
                  {article.excerpt}
                </p>
              )}
              <div className="mt-3.5 flex gap-2 flex-wrap items-center font-sans text-[12px] text-[#6B6B6B]">
                <span className="text-[#0D0D0D] font-semibold">
                  {article.columnKind === 'opinion' ? FOUNDER.name : article.creatorName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="[font-variant-numeric:tabular-nums]">{formatShortDateEs(article.publishedAt)}</span>
                <span aria-hidden="true">·</span>
                <span className="[font-variant-numeric:tabular-nums]">{article.readTimeMinutes} min de lectura</span>
              </div>
            </article>
          )}

          {otherColumns.length > 0 && (
            <section aria-labelledby="h-cols" className="flex-1 basis-[240px] min-w-0 pl-7 border-l border-[#0D0D0D]/[0.12] flex flex-col">
              <h2 id="h-cols" className="m-0 pb-4 border-b border-[#0D0D0D] flex justify-between font-sans text-[10px] font-semibold uppercase tracking-[0.06em] text-[#0D0D0D]">
                <span><span className="text-sala-accent">✱</span>&nbsp; Últimas columnas</span>
                <Link href="/columnas" className="text-sala-accent-dark normal-case font-semibold tracking-normal">Ver todas →</Link>
              </h2>
              {otherColumns.map((post, i) => (
                <Link
                  key={post.id}
                  href={`/${post.creatorSlug}/${post.slug}`}
                  className={`group block pt-4 pb-4 ${i < otherColumns.length - 1 ? 'border-b border-[#0D0D0D]/[0.12]' : ''}`}
                >
                  {post.coverImageUrl && (
                    <div className="relative aspect-[2/1] rounded-image overflow-hidden bg-[#0D0D0D]">
                      <Image
                        src={post.coverImageUrl}
                        alt=""
                        fill
                        className="object-cover"
                        style={coverObjectPosition(post.coverFocusX, post.coverFocusY)}
                        sizes="(max-width: 1024px) 100vw, 360px"
                      />
                    </div>
                  )}
                  <div className="font-serif font-bold text-[15px] leading-[1.3] mt-3 group-hover:text-sala-accent-dark transition-colors">
                    {post.title}
                  </div>
                  {post.excerpt && (
                    <div className="text-[12.5px] leading-[1.45] text-[#4A4A4A] mt-[3px]">{post.excerpt}</div>
                  )}
                  <div className="font-sans text-[11.5px] text-[#6B6B6B] mt-[5px] [font-variant-numeric:tabular-nums]">
                    {formatShortDateEs(post.publishedAt)}
                  </div>
                </Link>
              ))}
            </section>
          )}
        </main>
      </section>

      {/* ── BOLETÍN — suscripción + 4 polaroids (Artículos/Rondas/Semillero/Patrocinio) ── */}
      <section
        aria-labelledby="h-news"
        className="relative overflow-hidden bg-[#0D0D0D] text-white border-t-[3px] border-sala-accent"
      >
        <svg aria-hidden="true" width={440} height={440} viewBox="0 0 440 440" className="absolute -left-[190px] -top-[200px]">
          <g fill="none" stroke="#E8521A">
            <circle cx={220} cy={220} r={60} strokeOpacity={0.28} />
            <circle cx={220} cy={220} r={110} strokeOpacity={0.2} />
            <circle cx={220} cy={220} r={160} strokeOpacity={0.14} />
            <circle cx={220} cy={220} r={210} strokeOpacity={0.08} />
          </g>
          <circle cx={220} cy={220} r={5} fill="#E8521A" fillOpacity={0.6} />
        </svg>
        <svg aria-hidden="true" width={440} height={440} viewBox="0 0 440 440" className="absolute -right-[190px] -bottom-[230px]">
          <g fill="none" stroke="#E8521A">
            <circle cx={220} cy={220} r={60} strokeOpacity={0.28} />
            <circle cx={220} cy={220} r={110} strokeOpacity={0.2} />
            <circle cx={220} cy={220} r={160} strokeOpacity={0.14} />
            <circle cx={220} cy={220} r={210} strokeOpacity={0.08} />
          </g>
          <circle cx={220} cy={220} r={5} fill="#E8521A" fillOpacity={0.6} />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-[200px] w-[300px]"
          style={{
            backgroundImage: 'radial-gradient(#E8521A 1px, transparent 1.2px)',
            backgroundSize: '14px 14px',
            opacity: 0.22,
            WebkitMaskImage: 'linear-gradient(225deg, #000, transparent 70%)',
            maskImage: 'linear-gradient(225deg, #000, transparent 70%)',
          }}
        />
        <span aria-hidden="true" className="absolute left-[14%] top-[46%] text-sala-accent text-[16px] opacity-70">✱</span>
        <span aria-hidden="true" className="absolute right-[15%] top-[58%] text-sala-accent text-[14px] opacity-60">+</span>

        <div className="relative max-w-[1120px] mx-auto px-6 pt-[30px] pb-[26px] flex flex-col items-center text-center">
          <div className="flex items-center gap-2.5 text-sala-accent text-[11px] font-bold tracking-[0.12em]">
            <span aria-hidden="true" className="w-6 h-px bg-sala-accent" />
            BOLETÍN NEBBULER
            <span aria-hidden="true" className="w-6 h-px bg-sala-accent" />
          </div>
          <h2 id="h-news" className="font-serif font-bold text-white text-[28px] leading-[1.2] tracking-[-0.01em] mt-2.5 max-w-[760px]">
            El venture capital de LATAM,{" "}
            <span className="bg-sala-accent text-[#0D0D0D] px-[0.15em]" style={{ boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
              cada semana
            </span>{" "}
            en tu correo
          </h2>
          <p className="mt-1.5 font-sans text-[13.5px] text-[#A0A0A0]">
            Rondas, startups y análisis, sin relleno. Gratis y puedes salir cuando quieras.
          </p>

          <div className="mt-3.5">
            <SubscribeWidget darkPill placeholder="tu@correo.com" ctaLabel="Suscribirme" />
          </div>

          <div className="mt-[22px] flex flex-wrap justify-center gap-x-[18px] gap-y-4">
            <PolaroidSticker
              idx={1} seed={7} rotateDeg={-3}
              panelFill="#E8DFCB" innerBorderStroke="#0D0D0D" frameStroke="#0D0D0D" labelFill="#0D0D0D"
              indexLabel="N.º 01" titleText="Artículos"
              captionTitle="Artículos" captionBody="Análisis y columnas de la semana"
            >
              <ArticulosArtwork />
            </PolaroidSticker>
            <PolaroidSticker
              idx={2} seed={14} rotateDeg={2}
              panelFill="#E8521A" innerBorderStroke="#FFF4EC" frameStroke="#0D0D0D" labelFill="#FFF4EC"
              indexLabel="N.º 02" titleText="Rondas"
              captionTitle="Últimas rondas" captionBody="Lo que se levantó, con montos y lead"
            >
              <RondasArtwork />
            </PolaroidSticker>
            <PolaroidSticker
              idx={3} seed={21} rotateDeg={-2}
              panelFill="#1A1A1A" innerBorderStroke="#F3EFE8" frameStroke="#F3EFE8" labelFill="#F3EFE8"
              indexLabel="N.º 03" titleText="Semillero"
              captionTitle="Semillero" captionBody="Startups que recién empiezan"
            >
              <SemilleroArtwork />
            </PolaroidSticker>
            <PolaroidSticker
              idx={4} seed={28} rotateDeg={3}
              panelFill="#A63A0F" innerBorderStroke="#FBEFE6" frameStroke="#F3EFE8" labelFill="#FBEFE6"
              indexLabel="N.º 04" titleText="Patrocinio"
              captionTitle="Patrocinadores" captionBody="Aliados exclusivos de cada edición"
            >
              <PatrocinioArtwork />
            </PolaroidSticker>
          </div>
        </div>
      </section>

      {/* ── PERFIL DESTACADO — una startup del Semillero marcada is_featured ── */}
      {featuredProject && (
        <section className="relative bg-white text-[#0D0D0D] font-sans">
          <div className="max-w-[1120px] mx-auto px-6 py-12">
            <div className="relative overflow-hidden rounded-[24px] px-8 py-10 sm:px-10 sm:py-10" style={{ background: "linear-gradient(120deg,#FBF9F4 0%,#FBF3EA 55%,#F8DFCF 100%)" }}>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 bottom-0 h-[160px] w-[260px]"
                style={{
                  backgroundImage: "radial-gradient(#0D0D0D 1px, transparent 1.2px)",
                  backgroundSize: "14px 14px",
                  opacity: 0.07,
                  WebkitMaskImage: "linear-gradient(45deg, #000, transparent 70%)",
                  maskImage: "linear-gradient(45deg, #000, transparent 70%)",
                }}
              />
              <span aria-hidden="true" className="absolute right-5 top-4 text-sala-accent text-[18px]">✱</span>

              <div className="relative flex flex-wrap items-center gap-10 gap-x-10">
                <div className="flex-1 basis-[380px] min-w-0">
                  <div className="flex items-center gap-2.5 text-[#B23A0C] text-[11px] font-bold tracking-[0.12em]">
                    <span aria-hidden="true" className="w-6 h-px bg-[#B23A0C]" />
                    PERFIL DESTACADO · SEMILLERO
                  </div>
                  <h2 className="font-serif font-bold text-[clamp(28px,3.4vw,38px)] leading-[1.12] tracking-[-0.01em] mt-3.5">
                    <span className="bg-sala-accent text-white px-[0.15em]" style={{ boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
                      {featuredProject.name}
                    </span>
                  </h2>
                  {(featuredProject.problem ?? featuredProject.tagline) && (
                    <p className="mt-3.5 font-sans text-[15px] leading-[1.6] text-[#4A4A4A] max-w-[30rem]">
                      {featuredProject.problem ?? featuredProject.tagline}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 mt-4">
                    {featuredProject.countryName && (
                      <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-white text-[12px] font-semibold">
                        {featuredProject.flagEmoji && <span aria-hidden="true">{featuredProject.flagEmoji}</span>}
                        {featuredProject.countryName}
                      </span>
                    )}
                    {featuredProject.sector && (
                      <span className="inline-flex items-center h-7 px-3 rounded-full bg-white text-[12px] font-semibold">
                        {featuredProject.sector}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-white text-[12px] font-semibold">
                      <StageGlyph stage={featuredProject.stage} size={16} className="text-sala-accent" />
                      Etapa: {stageLabel(featuredProject.stage)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 mt-6">
                    <Link
                      href={`/radar/semillero/${featuredProject.slug}`}
                      className="h-[42px] px-[22px] inline-flex items-center bg-[#0D0D0D] text-white rounded-full text-[13.5px] font-bold"
                    >
                      Ver el perfil completo →
                    </Link>
                    <Link href="/radar/semillero" className="text-[13px] font-bold pb-0.5 border-b border-[#0D0D0D]">
                      Ver más del Semillero
                    </Link>
                  </div>
                </div>

                <div className="flex-[0_1_400px] min-w-[260px] relative">
                  <div className="relative w-full aspect-[5/4] rounded-[20px] overflow-hidden bg-[#E4DCCB] flex items-center justify-center">
                    {featuredProject.founders[0]?.photoUrl ? (
                      <Image src={featuredProject.founders[0].photoUrl} alt="" fill className="object-cover" sizes="400px" />
                    ) : (
                      <span className="font-sans text-[13px] text-[#6B6B6B]">Foto pendiente</span>
                    )}
                  </div>
                  {featuredProject.founders[0]?.name && (
                    <div className="absolute -left-5 bottom-5 bg-white rounded-[14px] px-4 py-3 shadow-[0_8px_24px_rgba(13,13,13,0.12)]">
                      <div className="font-serif font-bold text-[15px]">{featuredProject.founders[0].name}</div>
                      <div className="text-[12px] text-[#6B6B6B] mt-0.5">
                        {[featuredProject.founders[0].role, featuredProject.name].filter(Boolean).join(" · ")}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {featuredProject.metrics.length > 0 && (
                <div className="relative mt-8 grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
                  {featuredProject.metrics.slice(0, 4).map((m, i, arr) => {
                    const last = i === arr.length - 1 && arr.length > 1
                    return (
                      <div
                        key={m.label}
                        className={`rounded-[16px] px-5 py-4 border ${last ? "bg-sala-accent border-transparent" : "bg-white/80 border-[#0D0D0D]/[0.08]"}`}
                      >
                        <div className="font-sans font-bold text-[28px] leading-[1.1] [font-variant-numeric:tabular-nums] text-[#0D0D0D]">
                          {m.value}
                        </div>
                        <div className={`text-[12.5px] mt-1 ${last ? "text-[#0D0D0D] font-semibold" : "text-[#5C5C5C]"}`}>
                          {m.label}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── SEMILLERO — proyectos que apenas empiezan; oculto si no hay ──── */}
      {semillero.length > 0 && (
        <section className="bg-[#F7F4EF]">
          <div className="max-w-7xl mx-auto px-6 pt-14 pb-14 sm:pb-16">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 mb-8">
              <div>
                <h2 className="font-serif font-bold text-[#0D0D0D] text-[clamp(30px,4vw,44px)] leading-tight tracking-[-0.01em] mb-2 flex items-center gap-3">
                  <span className="text-sala-accent">✱</span> Semillero
                </h2>
                <p className="text-[15px] sm:text-[16px] text-[#4A4A4A] leading-relaxed max-w-xl">
                  Startups de LATAM que apenas empiezan. Conócelas antes de su primera ronda.
                </p>
              </div>
              <Link
                href="/radar/semillero"
                className="group inline-flex items-baseline gap-2 text-[13px] font-semibold text-[#0D0D0D] border-b border-[#0D0D0D] pb-0.5 hover:text-sala-accent-dark hover:border-sala-accent-dark transition-colors"
              >
                Explorar el Semillero
                <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {semillero.map((p) => <SemilleroCard key={p.id} p={p} />)}
            </div>
            <div className="mt-8 pt-5 border-t border-dotted border-[#0D0D0D]/40 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2">
              <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6B6B6B] mr-1.5">
                Cómo crece una startup
              </span>
              {SEMILLERO_STAGES.map((s, i) => (
                <span key={s.value} className="flex items-center gap-3.5">
                  {i > 0 && <span aria-hidden="true" className="text-[#9A9384]">→</span>}
                  <span className="flex items-center gap-1.5">
                    <StageGlyph stage={s.value} size={28} className="text-sala-accent" />
                    <span>
                      <span className="block text-[12.5px] font-semibold leading-tight text-[#0D0D0D]">{STAGE_BOTANY[s.value]}</span>
                      <span className="block text-[10.5px] leading-tight text-[#6B6B6B]">{s.label}</span>
                    </span>
                  </span>
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── REPORTES — informes del Radar; solo lo que existe hoy ─────────── */}
      <section className="relative overflow-hidden bg-white text-[#0D0D0D] font-sans">
        <span aria-hidden="true" className="absolute right-[6%] top-10 text-sala-accent text-[18px]">✱</span>
        <div className="relative max-w-[1120px] mx-auto px-6 pt-14 pb-[52px]">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pb-5 border-b border-[#0D0D0D]">
            <div>
              <h2 className="font-serif font-bold text-[clamp(30px,4vw,36px)] leading-tight flex items-center gap-3">
                <span aria-hidden="true" className="text-sala-accent text-[28px]">✱</span> Reportes
              </h2>
              <p className="mt-2.5 text-[14px] leading-[1.5] text-[#4A4A4A] max-w-[32rem]">
                Informes de Nebbuler con los datos del Radar, listos para tu próxima decisión.
              </p>
            </div>
          </div>
          <div className="mt-7 grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
            <article className="flex flex-col min-w-0">
              <div className="bg-[#E9E5DD] rounded-xl py-7 flex justify-center">
                <div className="w-[62%]" style={{ filter: "drop-shadow(0 12px 18px rgba(13,13,13,0.28))", borderRadius: 2, overflow: "hidden" }}>
                  <svg role="img" aria-label="Portada del Informe Radar" viewBox="0 0 240 320" width="100%" style={{ display: "block", aspectRatio: "3/4", height: "auto" }}>
                    <rect width={240} height={320} fill="#0D0D0D" />
                    <g fill="none" stroke="#E8521A">
                      <circle cx={150} cy={116} r={26} strokeOpacity={0.9} />
                      <circle cx={150} cy={116} r={52} strokeOpacity={0.6} />
                      <circle cx={150} cy={116} r={78} strokeOpacity={0.38} />
                      <circle cx={150} cy={116} r={104} strokeOpacity={0.2} />
                    </g>
                    <circle cx={150} cy={116} r={7} fill="#E8521A" />
                    <text x={18} y={30} fontFamily="Libre Baskerville,Georgia,serif" fontWeight={700} fontSize={13} fill="#fff">
                      Nebbuler<tspan fill="#E8521A">.</tspan>
                    </text>
                    <text x={222} y={30} textAnchor="end" fontFamily="Public Sans,sans-serif" fontWeight={700} fontSize={6.5} letterSpacing={1.4} fill="#E8521A">
                      INFORME · MENSUAL
                    </text>
                    <text x={18} y={220} fontFamily="Libre Baskerville,Georgia,serif" fontWeight={700} fontSize={21} fill="#fff">Informe Radar</text>
                    <rect x={18} y={234} width={26} height={3} fill="#E8521A" />
                    <text x={18} y={254} fontFamily="Public Sans,sans-serif" fontSize={9.5} fill="#B9B9B9">Rondas investigadas mes a mes</text>
                    <text x={18} y={304} fontFamily="Public Sans,sans-serif" fontWeight={600} fontSize={7} letterSpacing={1} fill="#8A8A8A">NEBBULER.COM</text>
                  </svg>
                </div>
              </div>
              <h3 className="font-serif font-bold text-[16px] leading-[1.3] mt-4 mb-2 min-h-[42px]">
                Informe Radar — edición mensual
              </h3>
              <div className="border-t border-[#0D0D0D]">
                {[
                  ["Incluye", "PDF por email"],
                  ["Autor", "Equipo Nebbuler"],
                  ["Frecuencia", "Mensual"],
                  ["Muestra", "Edición de diciembre, gratis"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 py-[7px] border-b border-[#0D0D0D]/[0.12] text-[12px]">
                    <span className="text-[#6B6B6B]">{k}</span>
                    <span className="font-medium text-right">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-auto pt-4 flex justify-between items-center gap-2.5">
                <div>
                  <div className="font-sans text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#6B6B6B]">Desde</div>
                  <div className="font-sans font-bold text-[22px] leading-[1.1] mt-0.5 [font-variant-numeric:tabular-nums]">US$95/mes</div>
                </div>
                <Link href="/radar-report" className="h-[38px] px-[18px] flex items-center bg-[#0D0D0D] text-white rounded-full text-[12.5px] font-bold">
                  Ver el informe →
                </Link>
              </div>
            </article>

            <article className="flex flex-col min-w-0 border border-dashed border-sala-accent/50 rounded-xl p-6 items-center justify-center text-center bg-[#FBF9F4]">
              <span aria-hidden="true" className="text-sala-accent text-[20px] mb-2">✱</span>
              <h3 className="font-serif font-bold text-[16px] leading-[1.3] mb-2">Más informes, en camino</h3>
              <p className="text-[12.5px] leading-[1.5] text-[#6B6B6B] max-w-[20rem]">
                Rankings de fondos y guías para fundadores, a medida que el equipo los termine.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* ── PATROCINADORES — sin confirmar todavía; invitación real ──────── */}
      <section className="relative bg-white text-[#0D0D0D] font-sans">
        <div className="max-w-[1120px] mx-auto px-6 pb-16">
          <div className="relative overflow-hidden bg-[#F0ECE4] rounded-[24px] px-8 py-11 sm:px-10 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 h-[160px] w-[240px]"
              style={{
                backgroundImage: "radial-gradient(#0D0D0D 1px, transparent 1.2px)",
                backgroundSize: "14px 14px",
                opacity: 0.08,
                WebkitMaskImage: "linear-gradient(225deg, #000, transparent 70%)",
                maskImage: "linear-gradient(225deg, #000, transparent 70%)",
              }}
            />
            <div className="relative flex items-center justify-center gap-2.5 text-[#B23A0C] text-[11px] font-bold tracking-[0.12em]">
              <span aria-hidden="true" className="w-6 h-px bg-[#B23A0C]" />
              PATROCINADORES
              <span aria-hidden="true" className="w-6 h-px bg-[#B23A0C]" />
            </div>
            <h2 className="relative font-serif font-bold text-[clamp(22px,3vw,28px)] leading-[1.2] mt-3">
              Espacio para tu marca, junto a{" "}
              <span className="bg-sala-accent text-[#0D0D0D] px-[0.15em]">el boletín</span>
            </h2>
            <p className="relative mt-2.5 text-[14px] leading-[1.55] text-[#4A4A4A] max-w-[34rem] mx-auto">
              Todavía no tenemos patrocinadores confirmados. Si tu marca quiere llegar a fundadores e inversores de LATAM, conversemos.
            </p>
            <Link
              href="/contacto"
              className="relative mt-6 inline-flex h-[42px] px-6 items-center bg-[#0D0D0D] text-white rounded-full text-[13.5px] font-bold"
            >
              Hablemos de tu marca →
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER — estático, servidor ─────────────────────────────────── */}
      <footer className="relative overflow-hidden bg-[#0D0D0D] text-white font-sans border-t-[3px] border-sala-accent">
        <svg aria-hidden="true" width={440} height={440} viewBox="0 0 440 440" className="absolute -right-[170px] -top-[190px]">
          <g fill="none" stroke="#E8521A">
            <circle cx={220} cy={220} r={60} strokeOpacity={0.26} />
            <circle cx={220} cy={220} r={110} strokeOpacity={0.18} />
            <circle cx={220} cy={220} r={160} strokeOpacity={0.12} />
            <circle cx={220} cy={220} r={210} strokeOpacity={0.07} />
          </g>
          <circle cx={220} cy={220} r={5} fill="#E8521A" fillOpacity={0.6} />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-[180px] w-[280px]"
          style={{
            backgroundImage: "radial-gradient(#E8521A 1px, transparent 1.2px)",
            backgroundSize: "14px 14px",
            opacity: 0.16,
            WebkitMaskImage: "linear-gradient(135deg, #000, transparent 70%)",
            maskImage: "linear-gradient(135deg, #000, transparent 70%)",
          }}
        />

        <div className="relative max-w-[1120px] mx-auto px-6 pt-[52px] pb-7">
          <div className="flex flex-wrap gap-x-12 gap-y-10 justify-between">
            <div className="flex-[1.4_1_240px] min-w-0 max-w-[300px]">
              <Link href="/" aria-label="Nebbuler, inicio" className="inline-block">
                <NebbulerWordmark size={30} variant="light" />
              </Link>
              <p className="font-serif italic text-[14px] leading-[1.55] text-[#B5B5B5] mt-3.5">
                El venture capital que antes no se contaba.
              </p>
              <a
                href="#h-news"
                className="inline-flex items-center mt-4.5 h-9 px-4 rounded-full bg-sala-accent text-[#0D0D0D] text-[12.5px] font-bold"
              >
                Suscribirme al boletín →
              </a>
            </div>

            {([
              { title: "Explorar", links: [
                { label: "Columnas de Founders", href: "/columnas" },
                { label: "La Revista",    href: "/revista" },
                { label: "Radar de Startups", href: "/radar" },
                { label: "Semillero",     href: "/radar/semillero" },
                { label: "Noticias recientes", href: "/noticias" },
              ]},
              { title: "Fundadores", links: [
                { label: "Glosario", href: "/glosario" },
                { label: "Postular mi startup", href: "/fundadores/postular" },
              ]},
              { title: "Empresa", links: [
                { label: "Sobre Nebbuler", href: "/sobre" },
                { label: "Servicios",      href: "/servicios" },
                { label: "Informe Radar", href: "/radar-report" },
                { label: "Contacto",       href: "/contacto" },
                { label: "Términos",       href: "/terminos" },
                { label: "Privacidad",     href: "/privacidad" },
              ]},
            ] as { title: string; links: { label: string; href: string }[] }[]).map(({ title, links }) => (
              <nav aria-label={title} key={title} className="flex-1 basis-[140px] min-w-0 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-white mb-2">
                  <span className="text-sala-accent">✱</span> {title}
                </div>
                {links.map(({ label, href }) => (
                  <Link key={label} href={href} className="text-[13px] leading-[1.4] text-[#B5B5B5] hover:text-white py-1 transition-colors">
                    {label}
                  </Link>
                ))}
              </nav>
            ))}
          </div>

          <p className="mt-10 text-[11px] text-[#8F8F8F] flex flex-wrap items-center gap-x-1.5 gap-y-1">
            Busca el sello
            <HumanBadge className="bg-white border border-white/15 px-1.5 py-0.5" hideAiClaim />
            en los autores verificados.
          </p>

          <p className="mt-4 text-[10px] text-[#777] leading-[1.8] max-w-[640px]">
            Nebbuler es un medio editorial independiente de inteligencia sobre venture capital
            y tecnología en América Latina. El contenido publicado es informativo y periodístico
            — no constituye asesoría de inversión, oferta de valores ni recomendación de compra
            o venta.
          </p>

          <div className="mt-8 pt-4 border-t border-[#2A2A2A] flex items-center justify-between flex-wrap gap-4 text-[12px] text-[#8F8F8F]">
            <span>© 2026 Nebbuler. Todos los derechos reservados.</span>

            <div className="hidden sm:flex items-center gap-3">
              <div>
                <p className="text-[9px] text-white/40 uppercase tracking-[0.14em] mb-0.5">Instala la app</p>
                <p className="text-[8px] text-white/20">Escanea con tu móvil</p>
              </div>
              <Image src="/nebbuler-qr.svg" alt="Instala Nebbuler como app" width={44} height={44} className="opacity-70 hover:opacity-100 transition-opacity" />
            </div>

            <a href="mailto:hello@nebbuler.com" className="hover:text-white transition-colors">
              hello@nebbuler.com
            </a>
          </div>
        </div>

        <svg aria-hidden="true" width="100%" height={26} className="relative block">
          <defs>
            <pattern id="sprouts" width={56} height={26} patternUnits="userSpaceOnUse">
              <path d="M28 26V15" stroke="#E8521A" strokeWidth={1.4} />
              <path d="M28 18C23 18 21 15 21 12C25 12 28 14 28 18Z" fill="#E8521A" />
              <path d="M28 15C28 11 31 8 35 8C35 12 32 15 28 15Z" fill="#E8521A" />
            </pattern>
          </defs>
          <rect width="100%" height={26} fill="url(#sprouts)" fillOpacity={0.6} />
          <rect y={25} width="100%" height={1} fill="#E8521A" fillOpacity={0.5} />
        </svg>
      </footer>
    </div>
  );
}
