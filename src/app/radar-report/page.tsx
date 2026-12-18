import type { Metadata } from 'next'
import Link from 'next/link'
import Nav from '@/components/nav'
import { InquiryForm } from '@/components/signal/inquiry-form'
import type { InquiryService } from '@/lib/inquiries/types'
import { getAllRadarDeals } from '@/lib/radar'
import { RadarSweep } from './_radar-sweep'

export const metadata: Metadata = {
  title: 'Informe Radar — el venture capital en LATAM, investigado cada mes · Nebbuler',
  description:
    'Cada mes rastreamos las rondas de inversión en América Latina, investigamos quién puso el dinero y por qué, y te lo entregamos listo para leer en diez minutos. Edición de muestra gratis.',
  alternates: { canonical: 'https://nebbuler.com/radar-report' },
}

export const revalidate = 300

const SAMPLE_PDF = '/informes/nebbuler-radar-muestra-diciembre-2026.pdf'
const mono = 'font-[family-name:var(--font-mono)]'

const CONTENTS = [
  {
    n: '01',
    title: 'Rondas investigadas, no solo listadas',
    text: 'Cada ronda con lead investors y co-inversionistas confirmados, y el porqué detrás de la operación — no solo el monto.',
  },
  {
    n: '02',
    title: 'Análisis por sector y país',
    text: 'Cómo se cruzan etapa, instrumento y geografía en el mes, y qué significa — no solo una tabla.',
  },
  {
    n: '03',
    title: 'Lectura editorial del mes',
    text: 'Nuestra opinión, conectando el mes con el contexto regional y global. Firmada por el equipo que la escribe.',
  },
  {
    n: '04',
    title: 'Archivo completo',
    text: 'Acceso a todas las ediciones anteriores, desde tu segundo mes de suscripción.',
  },
]

const FOR_WHO = [
  'Fondos de venture capital seed y Serie A con tesis en LATAM.',
  'Family offices que están explorando la región.',
  'Corporate venture que necesita una lectura rápida y confiable, sin armar su propio equipo de research.',
]

const FAQ = [
  {
    q: '¿En qué se diferencia del Radar gratuito en nebbuler.com/radar?',
    a: 'El Radar público muestra las rondas y cifras agregadas. El Informe agrega lo que no está ahí: quién invirtió y por qué, contexto investigado ronda por ronda, análisis por sector en profundidad y nuestra lectura editorial del mes.',
  },
  {
    q: '¿Puedo compartirlo con mi equipo?',
    a: 'Sí, sin problema — el plan Individual ya incluye eso. Si tu organización necesita factura a su nombre o los extras del plan Institucional, revisa esa opción.',
  },
  {
    q: '¿Puedo cancelar cuando quiera?',
    a: 'Sí. Es una suscripción mensual sin permanencia — cancelas cuando quieras y dejas de recibir la siguiente edición.',
  },
  {
    q: '¿Cómo y cuándo llega?',
    a: 'Por email, en PDF, al cierre de cada mes. Si te suscribes a mitad de mes, tu primera edición es la del mes en curso.',
  },
]

const PLANS: {
  id: InquiryService
  name: string
  price: string
  tag?: string
  text: string
  features: string[]
  checkout?: string
}[] = [
  {
    id: 'radar-informe-individual',
    name: 'Individual',
    price: '95',
    text: 'Para fundadores, analistas, inversionistas ángel y consultores. Compártelo con tu equipo si quieres — no limitamos accesos.',
    features: [
      'Informe mensual completo por email',
      'Archivo de ediciones anteriores desde tu segundo mes',
      'Cancela cuando quieras',
    ],
    checkout: process.env.STRIPE_PAYMENT_LINK_RADAR_MENSUAL_INDIVIDUAL,
  },
  {
    id: 'radar-informe-equipo',
    name: 'Institucional',
    price: '250',
    tag: 'Para organizaciones',
    text: 'Para fondos y corporate venture que necesitan facturación a nombre de la organización y acceso editorial directo.',
    features: [
      'Todo lo del plan Individual',
      'Factura a nombre de tu organización',
      'Prioridad en el Deal Flow del Semillero de Nebbuler',
      'Un llamado trimestral de contexto con el equipo editorial',
    ],
    checkout: process.env.STRIPE_PAYMENT_LINK_RADAR_MENSUAL_EQUIPO,
  },
]

const ctaSolid =
  'inline-flex items-center gap-2 bg-[#FF4F00] text-white px-7 py-4 text-[13px] font-bold uppercase tracking-[0.04em] hover:bg-[#D43D00] transition-colors'
const ctaGhostDark =
  'inline-flex items-center gap-2 border border-white/25 text-white px-7 py-4 text-[13px] font-bold uppercase tracking-[0.04em] hover:border-[#FF4F00] hover:text-[#FF4F00] transition-colors'
const eyebrowLight = 'inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#FF4F00]'

function Spark({ className, delay = '0s' }: { className: string; delay?: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute text-[#FF4F00] animate-pulse ${className}`}
      style={{ animationDelay: delay }}
    >
      ✦
    </span>
  )
}

export default async function RadarReportPage() {
  const deals = await getAllRadarDeals()
  const countryCount = new Set(deals.map((d) => d.countryName)).size
  const sectorCount = new Set(deals.map((d) => d.sector).filter(Boolean)).size
  const blips = deals.slice(0, 6).map((d) => ({
    flagEmoji: d.flagEmoji,
    amountLabel: d.amountLabel,
    startupName: d.startupName,
  }))

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />

      {/* ── HERO · fondo negro, acentos naranjos, todo el texto explícitamente blanco ── */}
      <header className="relative overflow-hidden bg-[#0A0A0A] text-white">
        <div aria-hidden className="pointer-events-none absolute -top-40 -left-20 w-[30rem] h-[30rem] rounded-full bg-[#FF4F00]/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute bottom-0 right-0 w-[22rem] h-[22rem] rounded-full bg-[#FF4F00]/10 blur-3xl" />
        <Spark className="top-[12%] left-[8%] text-[12px]" delay="0.2s" />
        <Spark className="top-[70%] left-[18%] text-[9px] opacity-60" delay="1.4s" />
        <Spark className="top-[22%] right-[6%] text-[10px] opacity-70" delay="0.8s" />

        <div className="relative max-w-6xl mx-auto px-6 py-16 sm:py-24 grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#FF4F00]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4F00] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF4F00]" />
              </span>
              Edición de diciembre disponible esta semana
            </p>
            <h1 className="mt-5 font-serif font-bold text-white text-[clamp(32px,5vw,54px)] leading-[1.12] tracking-[-0.02em]">
              Todo el venture capital de LATAM. Investigado por nosotros.{' '}
              <span className="text-[#FF4F00]">Listo cada mes.</span>
            </h1>
            <p className="mt-6 max-w-lg text-[16px] sm:text-[17px] text-white/70 leading-relaxed">
              Cada mes rastreamos las rondas de inversión de la región y te lo entregamos listo para leer en diez
              minutos — sin que tengas que armar tu propio equipo de research.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 border border-[#FF4F00]/40 bg-[#FF4F00]/5 px-3 py-1.5">
              <span className="text-[#FF4F00]">◆</span>
              <span className={`text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF4F00] ${mono}`}>
                Nivel institucional
              </span>
            </div>
            <ul className="mt-4 space-y-2 max-w-lg">
              {[
                'Inversionistas confirmados, no el monto suelto.',
                'Contexto investigado en fuentes públicas, ronda por ronda.',
                'Lectura editorial propia — cada mes, sin que muevas un dedo.',
              ].map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-[14px] text-white/80">
                  <span className={`mt-0.5 text-[#FF4F00] ${mono}`}>✓</span>
                  {b}
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-wrap gap-4">
              <a href="#precios" className={ctaSolid}>Reservar mi copia de diciembre →</a>
              <a href={SAMPLE_PDF} className={ctaGhostDark}>Ver la edición de muestra (gratis) →</a>
            </div>

            <p className={`mt-5 text-[11px] text-white/40 ${mono}`}>
              🔒 pago seguro con Stripe · cancela cuando quieras · sin permanencia
            </p>

            {deals.length > 0 && (
              <dl className="mt-9 flex flex-wrap gap-x-10 gap-y-3 border-t border-white/10 pt-6">
                <div className="flex flex-col gap-1">
                  <dd className="font-serif text-[26px] font-bold leading-none text-white">{deals.length}</dd>
                  <dt className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/40">En el radar</dt>
                </div>
                <div className="flex flex-col gap-1">
                  <dd className="font-serif text-[26px] font-bold leading-none text-white">{countryCount}</dd>
                  <dt className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/40">Países</dt>
                </div>
                <div className="flex flex-col gap-1">
                  <dd className="font-serif text-[26px] font-bold leading-none text-white">{sectorCount}</dd>
                  <dt className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/40">Sectores</dt>
                </div>
              </dl>
            )}
          </div>

          <div>
            <RadarSweep blips={blips} />
            <p className={`mt-6 text-center text-[12px] text-white/40 leading-relaxed`}>
              Esto es el Radar público, en vivo. La edición completa va mucho más profundo.
            </p>
          </div>
        </div>
      </header>

      {/* ── QUÉ TRAE CADA EDICIÓN ─────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#121212] text-white py-20 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute -top-40 -left-32 w-[26rem] h-[26rem] rounded-full bg-[#FF4F00]/15 blur-3xl" />
        <Spark className="bottom-[10%] right-[10%] text-[11px]" delay="0.6s" />
        <div className="relative max-w-6xl mx-auto px-6">
          <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-4">
            <span className="w-6 h-[2px] bg-[#FF4F00]" />
            Qué trae cada edición
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            {CONTENTS.map((c) => (
              <div key={c.n} className="group flex gap-5 border border-[#3A3A3A] bg-[#1A1A1A] p-6 hover:border-[#FF4F00] transition-colors">
                <span className="font-serif font-bold text-[30px] leading-none text-[#FF4F00] shrink-0">{c.n}</span>
                <div>
                  <h3 className="font-serif font-bold text-white text-[19px] leading-tight mb-1.5">{c.title}</h3>
                  <p className="text-[14px] text-[#AAAAAA] leading-relaxed">{c.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── NO ES UN PDF GENÉRICO + PRUEBA ──────────────────────────────── */}
      <section className="border-b border-[#111] bg-white py-16">
        <div className="max-w-6xl mx-auto px-6 grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <p className={eyebrowLight}>No es un PDF genérico</p>
            <h2 className="mt-4 font-serif font-bold text-[26px] sm:text-[30px] leading-tight text-[#111]">
              Tu copia llega con tu nombre y un número de documento propio.
            </h2>
            <p className="mt-4 max-w-md text-[15px] text-[#555] leading-relaxed">
              Cada edición se emite por suscriptor, numerada. Así se ve antes de que la desbloquees.
            </p>
            <div className="relative mt-10 mb-6 py-6" style={{ perspective: '1600px' }}>
              <div
                aria-hidden
                className="absolute left-1/2 top-[85%] h-10 w-[70%] -translate-x-1/2 rounded-full bg-black/30 blur-2xl"
              />
              {/* dos hojas detrás, apenas visibles, para dar grosor de documento */}
              <div
                aria-hidden
                className="absolute inset-0 border border-[#111]/50 bg-[#161616]"
                style={{ transform: 'rotateY(-11deg) rotateX(3deg) translate(18px, 14px)', transformOrigin: 'left center' }}
              />
              <div
                aria-hidden
                className="absolute inset-0 border border-[#111]/70 bg-[#101010]"
                style={{ transform: 'rotateY(-11deg) rotateX(3deg) translate(9px, 7px)', transformOrigin: 'left center' }}
              />
              <div
                className="relative border border-[#111] bg-[#0A0A0A] text-white p-7 shadow-[0_35px_60px_-20px_rgba(0,0,0,0.65)]"
                style={{ transform: 'rotateY(-11deg) rotateX(3deg)', transformOrigin: 'left center' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF4F00]">Nebbuler Radar</span>
                  <span className={`text-[10px] text-white/40 ${mono}`}>RD-2026-12-····</span>
                </div>
                <p className="mt-6 font-serif text-[22px] leading-tight text-white">Startups LATAM, diciembre 2026</p>
                <p className={`mt-3 text-[11px] text-white/50 ${mono}`}>
                  Preparado para <span className="border-b border-dashed border-white/30">tu nombre aquí</span>
                </p>
                <div className="mt-6 space-y-2.5" aria-hidden>
                  <div className="h-2.5 w-[92%] rounded-sm bg-white/15 blur-[1px]" />
                  <div className="h-2.5 w-[80%] rounded-sm bg-white/15 blur-[1px]" />
                  <div className="h-2.5 w-[64%] rounded-sm bg-white/15 blur-[1px]" />
                </div>
                <div className="mt-6 flex items-center gap-2 border-t border-white/15 pt-5">
                  <span className="text-[13px]">🔒</span>
                  <p className="text-[11px] text-white/50">Rondas, inversionistas y análisis — visible solo para suscriptores.</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p className={eyebrowLight}>Así se ve una ronda real</p>
            <div className="mt-4 border border-[#111] p-7 sm:p-9">
              <div className={`flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.1em] text-[#767676] ${mono}`}>
                <span>🇧🇷 Brasil</span>
                <span>·</span>
                <span>US$125.0M</span>
                <span>·</span>
                <span>Serie D</span>
                <span>·</span>
                <span>Logística</span>
              </div>
              <h3 className="mt-3 font-serif font-bold text-[26px] text-[#111]">Mottu</h3>
              <p className="mt-3 text-[15px] text-[#333] leading-relaxed">
                Liderada por Uber —que además firmó un acuerdo comercial para dar a sus repartidores acceso a la
                flota y red de mantenimiento de Mottu—, con Baillie Gifford y Valor Capital Group. La ronda valora a
                la empresa en US$1.200M y la convierte en unicornio; la prensa especializada la reporta simplemente
                como «ronda», sin confirmar la etiqueta Serie D. Mottu alquila motocicletas con mantenimiento
                incluido a repartidores de delivery; venía de una Serie C de US$50M en 2023.
              </p>
            </div>
            <p className="mt-4 text-[13px] text-[#767676]">
              Esto es exactamente lo que recibes por cada una de las ~30 rondas del mes — no un extracto.
            </p>
          </div>
        </div>
      </section>

      {/* ── PARA QUIÉN ES ────────────────────────────────────────────── */}
      <section className="border-b border-[#111] bg-[#FAFAFA] py-16">
        <div className="max-w-6xl mx-auto px-6">
          <p className={eyebrowLight}>Para quién es</p>
          <ul className="mt-8 grid gap-6 sm:grid-cols-3">
            {FOR_WHO.map((f) => (
              <li key={f} className="border-l-2 border-[#FF4F00] pl-5 text-[15px] text-[#333] leading-relaxed">
                {f}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── PRECIO ───────────────────────────────────────────────────── */}
      <section id="precios" className="scroll-mt-8 bg-white py-20">
        <div className="max-w-5xl mx-auto px-6">
          <p className={eyebrowLight}>Precio de lanzamiento</p>
          <p className="mt-4 max-w-xl text-[14px] text-[#767676]">
            Es el precio para los primeros suscriptores, antes de fijar un rate card público — se recalibra con la
            demanda real.
          </p>
          <div className="mt-9 grid items-start gap-6 md:grid-cols-2">
            {PLANS.map((p) => {
              const checkout = p.checkout?.startsWith('https://') ? p.checkout : null
              return (
                <div
                  key={p.id}
                  className={`relative p-7 sm:p-9 ${p.tag ? 'border-2 border-[#FF4F00]' : 'border border-[#111]'}`}
                >
                  {p.tag && (
                    <span className="absolute -top-3 left-7 bg-[#FF4F00] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
                      {p.tag}
                    </span>
                  )}
                  <h3 className="font-serif font-bold text-[22px] text-[#111]">{p.name}</h3>
                  <p className="mt-4 font-serif text-[46px] font-bold text-[#111]">
                    <span className={`mr-2 text-[14px] font-sans font-normal text-[#767676] ${mono}`}>USD</span>
                    {p.price}
                    <span className="ml-1 text-[14px] font-sans font-normal text-[#767676]">/mes</span>
                  </p>
                  <p className="mt-3 text-[15px] text-[#555]">{p.text}</p>
                  <ul className="mt-6 space-y-2">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2 text-[14px] text-[#333]">
                        <span className={`text-[#FF4F00] ${mono}`}>✓</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  {checkout ? (
                    <a href={checkout} className={`${ctaSolid} mt-8`}>Reservar mi lugar →</a>
                  ) : (
                    <details className="mt-8">
                      <summary className={`${ctaSolid} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                        Reservar mi lugar →
                      </summary>
                      <div className="mt-6 bg-[#0A0A0A] p-6 sm:p-7">
                        <p className="mb-6 text-[13px] text-white/60">
                          No se cobra nada ahora. Te escribimos para coordinar el pago y la primera entrega.
                        </p>
                        <div className="[&_form]:!grid-cols-1">
                          <InquiryForm
                            service={p.id}
                            submitLabel="Enviar solicitud"
                            defaultMessage={`Quiero suscribirme al Informe Radar — plan ${p.name} (USD ${p.price}/mes).`}
                          />
                        </div>
                      </div>
                    </details>
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-8 flex gap-4 border border-[#111] bg-[#FAFAFA] p-6">
            <span className="text-[20px]">🛡️</span>
            <div>
              <p className="text-[14px] font-bold text-[#111]">Garantía de la primera edición</p>
              <p className="mt-1 text-[13px] text-[#555] leading-relaxed">
                Si la edición de diciembre no te aporta nada, escríbenos antes de la de enero y te devolvemos el pago
                completo — sin preguntas.
              </p>
            </div>
          </div>

          <p className="mt-6 text-[13px] text-[#767676]">
            Tu primera edición es la de diciembre. La de enero cierra el balance completo de 2026 del Radar — incluida
            si ya eres suscriptor.
          </p>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <section className="border-t border-[#111] bg-[#FAFAFA] py-16">
        <div className="max-w-3xl mx-auto px-6">
          <p className={eyebrowLight}>Preguntas frecuentes</p>
          <div className="mt-8 divide-y divide-[#E0E0E0] border-t border-[#E0E0E0]">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[16px] font-semibold text-[#111] [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-[#767676] transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-2xl text-[14px] text-[#555] leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── CIERRE ───────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#0A0A0A] text-white py-20">
        <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 w-[24rem] h-[24rem] rounded-full bg-[#FF4F00]/20 blur-3xl" />
        <Spark className="top-[18%] left-[12%] text-[12px]" delay="0.4s" />
        <Spark className="bottom-[22%] right-[20%] text-[10px] opacity-60" delay="1.2s" />
        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-serif font-bold text-white text-[clamp(28px,4vw,42px)] leading-[1.1]">
            La edición de diciembre sale esta semana.
          </h2>
          <p className="mt-4 text-[15px] text-white/60">
            Suscríbete ahora y no te pierdas el balance completo de 2026 en enero — incluido, sin costo extra.
          </p>
          <a href="#precios" className={`${ctaSolid} mt-8`}>Reservar mi copia →</a>
        </div>
      </section>

      <footer className="border-t border-[#111] bg-[#F6F4F1] py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap gap-6 text-[12px] text-[#767676]">
          <Link href="/" className="hover:text-[#111]">Inicio</Link>
          <Link href="/radar" className="hover:text-[#111]">Radar de Startups (gratis)</Link>
          <Link href="/servicios" className="hover:text-[#111]">Servicios</Link>
          <Link href="/terminos" className="hover:text-[#111]">Términos</Link>
          <Link href="/privacidad" className="hover:text-[#111]">Privacidad</Link>
        </div>
      </footer>
    </div>
  )
}
