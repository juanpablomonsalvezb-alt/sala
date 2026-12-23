import SubscribeWidget from './SubscribeWidget'

// Banner de suscripción con identidad de Nebbuler: bloque negro con borde de
// estampilla (perforado), marcador naranja en "cada semana" y tres promesas.
// Todos los textos llevan color explícito: el CSS global pinta los <p> de oscuro.
const PERF = (bg: string) => ({
  backgroundImage: `radial-gradient(circle at 7px 0, ${bg} 4.5px, transparent 5px)`,
  backgroundSize: '14px 9px',
  backgroundRepeat: 'repeat-x',
})

export default function NewsletterBanner({ paper = '#F6F4F1' }: { paper?: string }) {
  return (
    <section aria-labelledby="boletin-banner-title" className="relative bg-[#0D0D0D] text-white my-12">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[9px]" style={PERF(paper)} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[9px] rotate-180" style={PERF(paper)} />

      <div className="px-6 sm:px-12 py-14 flex flex-col items-center text-center">
        <span className="flex items-center gap-3 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FF6B35]">
          <span aria-hidden className="block w-8 h-px bg-[#FF6B35]" />
          Boletín Nebbuler
          <span aria-hidden className="block w-8 h-px bg-[#FF6B35]" />
        </span>

        <h2
          id="boletin-banner-title"
          className="mt-4 font-serif font-bold text-white text-[clamp(26px,4.2vw,38px)] leading-[1.15] max-w-[26ch]"
        >
          El venture capital de LATAM,{' '}
          <span
            className="bg-[#FF4F00] text-[#0D0D0D] px-[0.15em]"
            style={{ boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}
          >
            cada semana
          </span>{' '}
          en tu correo
        </h2>

        <p className="mt-4 font-sans text-[15px] leading-relaxed text-[#D6D2CC] max-w-[44ch]">
          Rondas, startups y análisis, sin relleno. Gratis y puedes salir cuando quieras.
        </p>

        <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 font-sans text-[13px] text-[#EDEAE5] list-none p-0">
          {['Rondas de la semana', 'Startups que recién empiezan', 'Análisis en español'].map((t, i) => (
            <li key={t} className="flex items-center gap-2">
              <span className="font-serif font-bold text-[#FF6B35] [font-variant-numeric:tabular-nums]">{String(i + 1).padStart(2, '0')}</span>
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-8 w-full flex justify-center">
          <SubscribeWidget darkPill placeholder="tu@correo.com" ctaLabel="Suscribirme" />
        </div>
      </div>
    </section>
  )
}
