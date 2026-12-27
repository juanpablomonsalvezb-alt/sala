// Sección "Semillero" que estaba en la portada. Se retiró el 2026-12-27 (la reemplaza
// "Startups que seguimos de cerca"); se conserva por si vuelve.
import Link from 'next/link'
import { SEMILLERO_STAGES, STAGE_BOTANY, type SemilleroProject } from '@/lib/semillero-shared'
import SemilleroCard from '@/app/radar/semillero/_card'
import { StageGlyph } from '@/components/semillero/ornaments'

export default function SemilleroHomeSection({ semillero }: { semillero: SemilleroProject[] }) {
  return (
    <>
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
    </>
  )
}
