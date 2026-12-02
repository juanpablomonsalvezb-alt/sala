import type { Metadata } from 'next'
import { SignalShell, eyebrow } from '@/components/signal/shell'
import { InquiryForm } from '@/components/signal/inquiry-form'
import type { InquiryService } from '@/lib/inquiries/types'

export const metadata: Metadata = {
  title: 'Estado del Venture en LATAM — Q4 2026 · Nebbuler',
  description:
    'Reporte sobre las rondas de inversión en América Latina por país, sector y etapa, con análisis editorial. Preventa abierta.',
  alternates: { canonical: 'https://nebbuler.com/radar-report' },
}

// Los días que faltan para el cierre del trimestre se recalculan cada hora.
export const revalidate = 3600

// Cierre de Q4 2026: fin del 31 de diciembre, hora de Santiago (UTC−3).
const QUARTER_END = Date.parse('2027-01-01T00:00:00-03:00')

const CONTENTS = [
  { title: 'Rondas por país', text: 'Dónde se levantó capital en América Latina durante el trimestre.' },
  { title: 'Rondas por sector', text: 'Qué industrias concentraron las operaciones.' },
  { title: 'Rondas por etapa', text: 'Cómo se repartieron las rondas, desde las más tempranas hasta las de crecimiento.' },
  { title: 'Análisis editorial', text: 'Qué significan esas cifras y qué conviene mirar después.' },
]

// Si existe el link de pago de Stripe, el botón lleva al checkout;
// si no, la compra se coordina con el formulario.
const PLANS: { id: InquiryService; name: string; price: string; text: string; checkout?: string }[] = [
  {
    id: 'report-individual',
    name: 'Individual',
    price: '500',
    text: 'Para una persona: fundadores, inversionistas ángel, analistas y consultores.',
    checkout: process.env.STRIPE_PAYMENT_LINK_RADAR_INDIVIDUAL,
  },
  {
    id: 'report-institucional',
    name: 'Institucional',
    price: '1.500',
    text: 'Para una organización: fondos, corporaciones, universidades y organismos.',
    checkout: process.env.STRIPE_PAYMENT_LINK_RADAR_INSTITUCIONAL,
  },
]

const cta =
  'inline-block bg-[#E8521A] px-7 py-4 text-[14px] font-bold text-[#0D0D0D] transition-colors hover:bg-white'

export default function RadarReportPage() {
  const daysLeft = Math.ceil((QUARTER_END - Date.now()) / 86_400_000)

  return (
    <SignalShell>
      <section className="py-20 sm:py-28">
        <p className={eyebrow}>
          {daysLeft > 1
            ? `Preventa abierta · Quedan ${daysLeft} días para el cierre del trimestre`
            : daysLeft === 1
              ? 'Preventa abierta · Último día del trimestre'
              : 'Trimestre cerrado · Reserva tu copia'}
        </p>
        <h1 className="mt-5 max-w-3xl text-[40px] text-white sm:text-[64px]">
          Estado del Venture en LATAM — Q4 2026
        </h1>
        <p className="mt-6 max-w-xl text-[17px] text-white/70">
          El trimestre en rondas de inversión, ordenado por país, sector y etapa, y explicado con criterio editorial.
        </p>
        <a href="#precios" className={`${cta} mt-10`}>Reservar el reporte →</a>
      </section>

      <section className="border-t border-white/15 py-14">
        <h2 className={eyebrow}>Qué contiene</h2>
        <div className="mt-8 grid gap-px bg-white/15 sm:grid-cols-2">
          {CONTENTS.map((c) => (
            <div key={c.title} className="bg-[#0D0D0D] py-7 sm:px-7">
              <h3 className="text-[22px] text-white">{c.title}</h3>
              <p className="mt-3 text-[15px] text-white/70">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="precios" className="scroll-mt-8 border-t border-white/15 py-14">
        <h2 className={eyebrow}>Precio</h2>
        <div className="mt-8 grid items-start gap-6 md:grid-cols-2">
          {PLANS.map((p) => {
            const checkout = p.checkout?.startsWith('https://') ? p.checkout : null
            return (
              <div key={p.id} className="border border-white/20 p-7 sm:p-9">
                <h3 className="text-[22px] text-white">{p.name}</h3>
                <p className="mt-4 font-serif text-[46px] text-white">
                  <span className="mr-2 font-sans text-[14px] text-white/60">USD</span>
                  {p.price}
                </p>
                <p className="mt-3 text-[15px] text-white/70">{p.text}</p>
                {checkout ? (
                  <a href={checkout} className={`${cta} mt-8`}>Comprar →</a>
                ) : (
                  <details className="mt-8">
                    <summary className={`${cta} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                      Reservar →
                    </summary>
                    <p className="my-6 text-[14px] text-white/70">
                      No se cobra nada ahora. Te escribimos para coordinar el pago y la fecha de entrega.
                    </p>
                    <div className="[&_form]:!grid-cols-1">
                      <InquiryForm
                        service={p.id}
                        submitLabel="Enviar reserva"
                        defaultMessage="Quiero reservar el reporte Estado del Venture en LATAM — Q4 2026."
                      />
                    </div>
                  </details>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </SignalShell>
  )
}
