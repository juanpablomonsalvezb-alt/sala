// Server Component — sin "use client".
// El H1 principal se renderiza directo en el servidor para LCP óptimo.
// Los islands interactivos (animaciones, ticker, FAQ) se cargan como Client Components
// importados con next/dynamic donde aplica ssr: false para los más pesados.

import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { PreguntaModule, GlosarioModule } from "@/components/home-discovery";
import { HomeTicker } from "@/components/home-ticker";
import { SocialProofCounter } from "@/components/social-proof-counter";
import { CategoryMarqueeDynamic } from "@/components/category-marquee-dynamic";
import {
  PlatformStats,
  FeaturesSection,
  ParaQuienes,
  PricingSection,
  FaqSection,
  CtaFinalAnimated,
} from "@/components/home-animations";
import { featuredCreators as featuredCreatorsData } from "@/data/creators"
import SubscribeWidget from "@/components/newsletter/SubscribeWidget"
import Nav from "@/components/nav"
import { NebbulerWordmark } from "@/components/nebbuler-wordmark"
import { getFounderColumns, getRevistaEditions } from "@/lib/official-content"
import { getRadarDeals } from "@/lib/radar"
import { HeroAuthButtons } from "@/components/auth-nav-actions"
import { HumanBadge, DemoProfileLabel } from "@/components/human-badge"

/* ─── Data estática — permanece en el servidor ──────────────────────────── */

const features = [
  { num: "I",   title: "Editor profesional",   body: "Escribe, formatea y publica contenido largo. Tú controlas qué es libre y qué es exclusivo." },
  { num: "II",  title: "Gestión de audiencia", body: "CRM de tus lectores. Segmenta, comunícate y conoce a quienes realmente pagan." },
  { num: "III", title: "Pagos directos",       body: "Cobra suscripciones mes a mes directo a tu cuenta. 0% de comisión — siempre." },
  { num: "IV",  title: "Analytics real",       body: "Aperturas, retención, ingresos. Los datos que importan para crecer." },
  { num: "V",   title: "Acceso por membresía", body: "Tus suscriptores pagan para leer lo que sólo tú puedes escribir." },
  { num: "VI",  title: "Listo en 15 minutos",  body: "Sin código, sin diseñador. Configuras tu perfil, precio y publicas hoy." },
];

const plans = [
  { name: "Nebbuler", price: "US$19", period: "/ mes", note: "0% comisión · pago en moneda local", cta: "Abrir mi sala →", featured: true, perks: ["Suscriptores ilimitados", "0% de comisión sobre tus ingresos", "Editor premium", "Analytics completo", "Soporte prioritario", "Sin contrato — cancela cuando quieras"] },
];

const faqs = [
  { q: "¿Necesito saber programar?",                        a: "No. Configuras tu sala en 15 minutos, sin código ni diseño." },
  { q: "¿Cómo recibo los pagos?",                           a: "Directo a tu cuenta. Nebbuler cobra US$19/mes fijo — tú te quedas con el 100% de tus ingresos." },
  { q: "¿Puedo tener contenido gratuito y de pago?",        a: "Sí. Tú decides qué es abierto y qué es exclusivo." },
  { q: "¿Qué pasa si cancelo?",                             a: "Cancelas cuando quieras. Tus datos quedan accesibles." },
  { q: "¿Nebbuler funciona en toda Latinoamérica?",         a: "Sí. Disponible en toda la región. Cobra en la moneda local de tu país." },
];

/* ─── Page (Server Component) ───────────────────────────────────────────── */

export default async function Home() {
  // Primera Plana: solo columnas. La Revista ya tiene su propio recuadro
  // destacado ("Edición #N") más abajo — mostrarla también acá arriba
  // duplicaba el contenido y, al ser la imagen de una página de PDF, se veía
  // recortada en esta caja horizontal.
  const officialPosts = await getFounderColumns(4)
  const radarDeals = await getRadarDeals(4)
  const revistaEditions = await getRevistaEditions(500)
  const latestEdition = revistaEditions[0] ?? null
  const editionNumber = revistaEditions.length

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">

      {/* ── TOP TICKER — Client Island (useState + setInterval) ─────────── */}
      <HomeTicker />

      {/* ── NAV — compartido con el resto del sitio ──────────────────────── */}
      <Nav />

      {/* ── PRIMERA PLANA — último contenido de Nebbuler Oficial ─────────── */}
      {officialPosts.length > 0 && (
        <section className="border-b border-[#E0E0E0] bg-[#FAFAFA]">
          <div className="max-w-7xl mx-auto px-6 py-10">
            <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-5">
              Nebbuler Oficial · Startups
            </p>
            <div className="grid md:grid-cols-[1.6fr_1fr] gap-10">
              {/* Historia principal */}
              <Link
                href={`/${officialPosts[0].creatorSlug}/${officialPosts[0].slug}`}
                className="group"
              >
                {officialPosts[0].coverImageUrl && (
                  <div className="relative aspect-[16/9] mb-5 overflow-hidden border border-[#E0E0E0]">
                    <Image
                      src={officialPosts[0].coverImageUrl}
                      alt={officialPosts[0].title}
                      fill
                      className="object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, 60vw"
                      priority
                    />
                  </div>
                )}
                <h2 className="font-serif font-bold text-[clamp(26px,4vw,44px)] leading-[1.1] tracking-[-0.01em] text-[#111] group-hover:text-[#FF4F00] transition-colors">
                  {officialPosts[0].title}
                </h2>
                {officialPosts[0].excerpt && (
                  <p className="mt-3 text-[15px] text-[#555] leading-relaxed">
                    {officialPosts[0].excerpt}
                  </p>
                )}
                <p className="mt-3 text-[11px] text-[#767676] uppercase tracking-[0.08em]">
                  {officialPosts[0].creatorName}
                  {officialPosts[0].category && ` · ${officialPosts[0].category}`}
                  {" · "}
                  {officialPosts[0].readTimeMinutes} min de lectura
                </p>
              </Link>

              {/* Secundarias */}
              {officialPosts.length > 1 && (
                <div className="flex flex-col divide-y divide-[#E0E0E0] md:border-l md:border-[#E0E0E0] md:pl-8">
                  {officialPosts.slice(1).map((post) => (
                    <Link
                      key={post.id}
                      href={`/${post.creatorSlug}/${post.slug}`}
                      className="group flex gap-4 py-4 first:pt-0"
                    >
                      {post.coverImageUrl && (
                        <div className="relative w-20 aspect-[4/3] shrink-0 overflow-hidden border border-[#E0E0E0]">
                          <Image
                            src={post.coverImageUrl}
                            alt={post.title}
                            fill
                            className="object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
                            sizes="80px"
                          />
                        </div>
                      )}
                      <div>
                        <h3 className="font-serif font-bold text-[17px] leading-tight text-[#111] group-hover:text-[#FF4F00] transition-colors">
                          {post.title}
                        </h3>
                        <p className="mt-1.5 text-[10px] text-[#767676] uppercase tracking-[0.06em]">
                          {post.creatorName}
                          {post.category && ` · ${post.category}`}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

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
                    <p className="text-[14px] font-bold text-[#111]">
                      {deal.flagEmoji} {deal.countryName} · {deal.amountLabel}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.06em] text-[#767676]">
                      {deal.stage} · {deal.startupName}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-3 mb-5">
              <Link
                href="/noticias"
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
                      className="object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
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

      {/* ── TICKER NEGRO — oculto en móvil (marquee pesado) ────────────── */}
      <div className="hidden sm:block">
        <CategoryMarqueeDynamic />
      </div>

      {/* ── CREADORES DESTACADOS — grid editorial ───────────────────────── */}
      {featuredCreatorsData.length > 0 && (
      <section className="border-t border-[#DEDEDE] py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-baseline justify-between mb-8">
            <div>
              <p className="text-[10px] font-sans font-bold tracking-[0.2em] uppercase text-[#999] mb-1">Nebbuler · Mayo 2026</p>
              <h2 className="font-serif text-2xl font-bold text-[#121212]">Los creadores más buscados este mes</h2>
            </div>
            <Link href="/directorio" className="text-xs font-sans font-bold tracking-[0.1em] uppercase text-[#FF4F00] hover:underline">
              Ver todos →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[#DEDEDE]">
            {featuredCreatorsData.map((creator) => (
              <div key={creator.slug} className="bg-white p-6">
                <p className="text-[10px] font-sans font-bold tracking-[0.15em] uppercase text-[#FF4F00] mb-2">{creator.specialty}</p>
                <h3 className="font-serif text-lg font-bold text-[#121212] mb-2 leading-tight group-hover:text-[#FF4F00] transition-colors">{creator.name}</h3>
                <p className="text-xs font-sans text-[#666] leading-relaxed mb-4 line-clamp-2">{creator.bio}</p>
                {/* Datos de src/data/creators: son perfiles de ejemplo, no verificados */}
                <DemoProfileLabel className="mb-4" />
                <div className="border-t border-[#DEDEDE] pt-4 flex justify-between items-center">
                  <span className="text-xs font-sans"><span className="font-bold text-[#121212]">${creator.price_clp.toLocaleString('es-CL')}</span><span className="text-[#999]">/mes</span></span>
                  <span className="text-xs font-sans text-[#999]"><span className="font-bold text-[#121212]">{creator.subscriber_count.toLocaleString('es-CL')}</span> suscriptores</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* ── DESCUBRIMIENTO — oculto en móvil ────────────────────────────── */}
      <div className="hidden sm:block">
        <PreguntaModule />
        <GlosarioModule />
      </div>

      {/* ── NEWSLETTER ──────────────────────────────────────────────────── */}
      <section className="bg-white py-16 border-t border-gray-100">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#DEDEDE]">
            {([
              {
                tag: "VIRAL",
                title: "¿Cuánto te quitan?",
                desc: "Descubre cuánto cobran las plataformas por tu trabajo. Compara y decide dónde publicar.",
                href: "/cuanto-te-quitan",
                cta: "Calcular →",
              },
              {
                tag: "MUNDIAL 2026",
                title: "Calendario de partidos",
                desc: "Agrega los 72 partidos del Mundial a tu Google Calendar o Apple Calendar con un clic.",
                href: "https://fifa2026.nebbuler.com/calendario",
                cta: "Ver calendario →",
                external: true,
              },
              {
                tag: "MUNDIAL 2026",
                title: "Predictor de bracket",
                desc: "Predice el Mundial completo: 12 grupos, 32 eliminatorias, final. Compite con amigos.",
                href: "https://fifa2026.nebbuler.com",
                cta: "Hacer predicción →",
                external: true,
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

      {/* ══ PARA CREADORES — monetización al final, como un plus ══════════ */}

      {/* ── FEATURES ─────────────────── oculto en móvil ───────────────── */}
      <div className="hidden sm:block">
        <FeaturesSection features={features} />
      </div>

      {/* ── POSTERS ──────────────────── manifiesto visual ──────────────── */}
      <section className="border-t border-[#E0E0E0] py-12 bg-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-[10px] font-sans font-bold tracking-[0.2em] uppercase text-[#FF4F00] mb-8 text-center">
            Por qué Nebbuler
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { src: '/social-images/posters/nebbuler_v2_1.png', alt: 'Meta lleva años cobrando por lo que tú sabes' },
              { src: '/social-images/posters/nebbuler_v2_2.png', alt: 'Cada vez que publicas gratis, alguien más gana dinero con tu conocimiento.' },
              { src: '/social-images/posters/nebbuler_v2_6.png', alt: 'Años de contenido de excelencia regalado. Ya es hora de que alguien te pague a ti.' },
              { src: '/social-images/posters/nebbuler_v2_7.png', alt: '0% de comisión. 100% tuyo.' },
              { src: '/social-images/posters/nebbuler_v2_9.png', alt: 'Tu conocimiento tiene precio.' },
            ].map((poster) => (
              <div key={poster.src} className="relative aspect-[3/4] overflow-hidden">
                <Image
                  src={poster.src}
                  alt={poster.alt}
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PARA QUIENES ─────────────── oculto en móvil ───────────────── */}
      <div className="hidden sm:block">
        <ParaQuienes />
      </div>

      {/* ── CIFRAS DE LA PLATAFORMA ─────────────────────────────────────── */}
      <section className="border-t border-[#E0E0E0]">
        <div className="max-w-7xl mx-auto px-6">
          <PlatformStats />
        </div>
      </section>

      {/* ── PRICING ─────────────────────────────────────────────────────── */}
      <PricingSection plans={plans} />

      {/* ── FAQ ─────────────────────────────────────────────────────────── */}
      <FaqSection faqs={faqs} />

      {/* ── CTA FINAL ───────────────────────────────────────────────────── */}
      <section className="bg-[#111] py-36 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#FF4F00]/12 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <CtaFinalAnimated />
        </div>
      </section>

      {/* ── FOOTER — estático, servidor ─────────────────────────────────── */}
      <footer className="bg-[#0A0A0A] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-10 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <NebbulerWordmark size={18} variant="light" />
              </div>
              <p className="text-[12px] text-white/35 leading-[1.75] max-w-[160px]">
                El venture capital que antes no se contaba.
              </p>
            </div>
            {([
              { title: "Plataforma", links: [
                { label: "Editor",      href: "/para-creadores" },
                { label: "Analytics",   href: "/para-creadores" },
                { label: "Pagos",       href: "/precios" },
                { label: "Membresías",  href: "/para-creadores" },
              ]},
              { title: "Para creadores", links: [
                { label: "Cómo funciona", href: "/para-creadores" },
                { label: "Precios",        href: "/precios" },
                { label: "Casos de uso",  href: "/para-creadores" },
                { label: "Abre tu sala",  href: "/abrir" },
              ]},
              { title: "Explorar", links: [
                { label: "Columnas de Founders", href: "/columnas" },
                { label: "La Revista",    href: "/revista" },
                { label: "Noticias recientes", href: "/noticias" },
                { label: "Directorio",    href: "/directorio" },
                { label: "Observatorio",  href: "/observatorio" },
                { label: "Glosario",      href: "/glosario" },
              ]},
              { title: "Herramientas", links: [
                { label: "¿Cuánto te quitan?",   href: "/cuanto-te-quitan" },
                { label: "Pulse",                 href: "/pulse" },
                { label: "Ranking",               href: "/leaderboard" },
                { label: "Mundial 2026",          href: "/mundial" },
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
