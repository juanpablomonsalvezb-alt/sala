import Image from 'next/image'
import Link from 'next/link'
import Nav from '@/components/nav'
import { StageGlyph, Stamp, catalogLabel } from '@/components/semillero/ornaments'
import { MILESTONE_KINDS } from '@/lib/fundadores/content'
import type { SemilleroProfile } from '@/lib/semillero'
import {
  BADGE_LABEL, SEMILLERO_STAGES, STAGE_BOTANY, lookingForLabel, stageLabel, type SemilleroProject,
} from '@/lib/semillero-shared'
import IntroForm from './_intro-form'

const dateFmt = (d: string) =>
  new Date(d).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Santiago' }).replace('.', '').toUpperCase()

export default function ProfileView({ profile }: { profile: SemilleroProfile }) {
  const { project: p, milestones, posts } = profile

  const hasMain = !!(p.problem || p.solution || p.founders.length || p.metrics.length || milestones.length || posts.length)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: p.name,
    description: p.tagline,
    url: p.websiteUrl ?? undefined,
    logo: p.logoUrl ?? undefined,
    address: { '@type': 'PostalAddress', addressCountry: p.countryName },
    founder: p.founders.map((f) => ({ '@type': 'Person', name: f.name, jobTitle: f.role, sameAs: f.linkedinUrl })),
  }

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#14161A]">
      <Nav />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <Link href="/radar/semillero" className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5B6068] hover:text-[#FF4F00]">
          ← Semillero
        </Link>

        <Header p={p} />

        {p.coverUrl && (
          <div className="relative mt-10 aspect-[21/9] w-full border border-[#14161A]">
            <Image src={p.coverUrl} alt={`Portada de ${p.name}`} fill className="object-cover" sizes="(min-width:1024px) 1000px, 100vw" priority />
          </div>
        )}

        <div className={`mt-14 grid gap-14 ${hasMain ? 'lg:grid-cols-[minmax(0,1fr)_300px]' : 'lg:grid-cols-2'}`}>
          {hasMain && <div className="flex flex-col gap-14">
            {p.problem && (
              <Section n="01" title="El problema">
                <p className="max-w-[62ch] whitespace-pre-line text-[17px] leading-[1.75]">{p.problem}</p>
              </Section>
            )}
            {p.solution && (
              <Section n="02" title="La solución">
                <p className="max-w-[62ch] whitespace-pre-line text-[17px] leading-[1.75]">{p.solution}</p>
              </Section>
            )}
            {p.founders.length > 0 && (
              <Section n="03" title={p.founders.length > 1 ? 'Quiénes lo hacen' : 'Quién lo hace'}>
                <ul className="grid gap-5 sm:grid-cols-2">
                  {p.founders.map((f) => (
                    <li key={f.name} className="flex items-center gap-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-[#14161A] bg-[#E9E2D0]">
                        {f.photoUrl ? (
                          <Image src={f.photoUrl} alt={f.name} fill className="object-cover" sizes="64px" />
                        ) : (
                          <span className="grid h-full w-full place-items-center font-serif text-[24px] font-bold" aria-hidden>
                            {f.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-serif text-[18px] font-bold leading-tight">{f.name}</p>
                        {f.role && <p className="text-[13px] text-[#5B6068]">{f.role}</p>}
                        {f.linkedinUrl && (
                          <a href={f.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-[12px] font-bold text-[#FF4F00] hover:text-[#D43D00]">
                            LinkedIn →
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
            {p.metrics.length > 0 && (
              <Section n="04" title="Cifras">
                <dl className="grid gap-px border border-[#14161A] bg-[#14161A] sm:grid-cols-2 lg:grid-cols-3">
                  {p.metrics.map((m) => (
                    <div key={m.label} className="bg-[#FBF9F4] p-4">
                      <dd className="font-serif text-[28px] font-bold leading-none">{m.value}</dd>
                      <dt className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5B6068]">{m.label}</dt>
                    </div>
                  ))}
                </dl>
              </Section>
            )}
            {milestones.length > 0 && (
              <Section n="05" title="Diario de avances">
                <ol className="border-l border-[#14161A] pl-6">
                  {milestones.map((m) => (
                    <li key={m.id} className="relative pb-8 last:pb-0">
                      <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 border border-[#14161A] bg-[#FF4F00]" aria-hidden />
                      <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5B6068]">
                        {dateFmt(m.date)} · {MILESTONE_KINDS.find((k) => k.value === m.kind)?.label ?? m.kind}
                      </p>
                      <h3 className="mt-1 font-serif text-[20px] font-bold leading-snug">{m.title}</h3>
                      <p className="mt-1 max-w-[62ch] whitespace-pre-line text-[15px] leading-[1.65] text-[#2A2D33]">{m.body}</p>
                    </li>
                  ))}
                </ol>
              </Section>
            )}
            {posts.length > 0 && (
              <Section n="06" title="Lo que hemos escrito">
                <ul className="divide-y divide-[#14161A]/20 border-y border-[#14161A]/20">
                  {posts.map((post) => (
                    <li key={post.id}>
                      <Link href={post.url} className="block py-4 hover:text-[#FF4F00]">
                        <span className="font-serif text-[18px] font-bold leading-snug">{post.title}</span>
                        {post.excerpt && <span className="mt-1 block text-[14px] text-[#5B6068]">{post.excerpt}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </div>}

          <div className={hasMain ? 'contents' : 'flex flex-col gap-8'}>
            <aside className={`flex flex-col gap-8 ${hasMain ? 'lg:sticky lg:top-6 lg:self-start' : ''}`}>
              <StageLadder stage={p.stage} />
              {p.lookingFor.length > 0 && (
                <div>
                  <h2 className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em]">Qué busca ahora</h2>
                  <ul className="flex flex-wrap gap-2">
                    {p.lookingFor.map((v) => (
                      <li key={v} className="border border-[#14161A] bg-[#FBF9F4] px-2.5 py-1 text-[12px] font-bold">{lookingForLabel(v)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {hasMain && <IntroForm slug={p.slug} name={p.name} />}
              {!hasMain && (
                <p className="max-w-[40ch] text-[14px] leading-relaxed text-[#5B6068]">
                  Estamos reuniendo más información de {p.name}. Cuando esté lista, la verás aquí.
                </p>
              )}
            </aside>
            {!hasMain && <IntroForm slug={p.slug} name={p.name} />}
          </div>
        </div>
      </main>
    </div>
  )
}

function Header({ p }: { p: SemilleroProject }) {
  return (
    <header className="mt-8 grid gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
      <div className="relative h-28 w-28 shrink-0 overflow-hidden border-2 border-[#14161A] bg-white shadow-[4px_4px_0_#14161A]">
        {p.logoUrl ? (
          <Image src={p.logoUrl} alt={`Logo de ${p.name}`} fill className="object-contain p-2" sizes="112px" priority />
        ) : (
          <span className="grid h-full w-full place-items-center font-serif text-[48px] font-bold" aria-hidden>
            {p.name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#5B6068]">Ficha {catalogLabel(p.number)}</span>
          {p.badges.map((b, i) => <Stamp key={b} tilt={i % 2 ? 2 : -2}>{BADGE_LABEL[b] ?? b}</Stamp>)}
        </div>
        <h1 className="mt-3 font-serif text-[clamp(34px,6vw,60px)] font-bold leading-[1.04] tracking-[-0.015em] break-words">{p.name}</h1>
        <p className="mt-3 max-w-[40ch] font-serif text-[clamp(19px,2.4vw,24px)] italic leading-snug text-[#2A2D33]">{p.tagline}</p>
        <p className="mt-5 font-mono text-[12px] uppercase tracking-[0.1em]">
          {[`${p.flagEmoji} ${p.countryName}`.trim(), p.sector].filter(Boolean).join('  /  ')}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {p.websiteUrl && (
            <a href={p.websiteUrl} target="_blank" rel="noopener noreferrer" className="bg-[#14161A] px-5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-[#FBF9F4] hover:bg-[#FF4F00]">
              Visitar sitio →
            </a>
          )}
          {p.linkedinUrl && (
            <a href={p.linkedinUrl} target="_blank" rel="noopener noreferrer" className="border border-[#14161A] px-5 py-3 text-[12px] font-bold uppercase tracking-[0.06em] hover:bg-[#14161A] hover:text-[#FBF9F4]">
              LinkedIn
            </a>
          )}
        </div>
      </div>
    </header>
  )
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-5 flex items-baseline gap-3 border-b border-[#14161A] pb-2">
        <span className="font-mono text-[12px] text-[#FF4F00]">{n}</span>
        <span className="font-serif text-[22px] font-bold">{title}</span>
      </h2>
      {children}
    </section>
  )
}

// Las cuatro etapas sobre una línea de suelo; la actual va resaltada.
function StageLadder({ stage }: { stage: SemilleroProject['stage'] }) {
  const current = SEMILLERO_STAGES.findIndex((s) => s.value === stage)
  return (
    <div>
      <h2 className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em]">En qué etapa está</h2>
      <ol className="grid grid-cols-4 border-b-2 border-[#14161A]">
        {SEMILLERO_STAGES.map((s, i) => (
          <li key={s.value} className={`flex flex-col items-center gap-1 pb-2 ${i === current ? 'text-[#FF4F00]' : 'text-[#14161A]/30'}`} aria-current={i === current ? 'step' : undefined}>
            <StageGlyph stage={s.value} size={i === current ? 44 : 32} />
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[14px] font-bold">{stageLabel(stage)}</p>
      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5B6068]">{STAGE_BOTANY[stage]}</p>
    </div>
  )
}
