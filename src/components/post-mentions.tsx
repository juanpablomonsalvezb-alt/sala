import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { COMPANY_COLUMNS, toMentionCompany, type MentionCompany } from '@/lib/mentions'

// "Mencionados en este artículo" — al fondo del post, separado en Startups y
// Fondos VC. Si la startup tiene ficha en /radar, el chip enlaza ahí.
export default async function PostMentions({ postId }: { postId: string }) {
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any)
    .from('sala_post_mentions')
    .select(`sala_companies(${COMPANY_COLUMNS})`)
    .eq('post_id', postId)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const companies: MentionCompany[] = ((data ?? []) as any[])
    .map((r) => r.sala_companies)
    .filter(Boolean)
    .map(toMentionCompany)

  if (companies.length === 0) return null

  const startups = companies.filter((c) => c.kind === 'startup')
  const funds = companies.filter((c) => c.kind === 'fondo_vc')
  const corporations = companies.filter((c) => c.kind === 'corporacion')
  const banks = companies.filter((c) => c.kind === 'banco')

  return (
    <section className="max-w-[680px] mt-10">
      <hr className="nyt-rule mb-6" />
      <h2 className="font-sans text-[13px] font-semibold uppercase tracking-[0.08em] text-[#666666] mb-4">
        Mencionados en este artículo
      </h2>
      {startups.length > 0 && <MentionRow label="Startups" items={startups} />}
      {funds.length > 0 && <MentionRow label="Fondos VC" items={funds} />}
      {banks.length > 0 && <MentionRow label="Bancos" items={banks} />}
      {corporations.length > 0 && <MentionRow label="Corporaciones" items={corporations} />}
    </section>
  )
}

function MentionRow({ label, items }: { label: string; items: MentionCompany[] }) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      <span className="font-sans text-[12px] uppercase tracking-[0.06em] text-[#767676] w-full sm:w-auto sm:mr-2">
        {label}
      </span>
      {items.map((c) => {
        const chip = (
          <span className="inline-flex items-center gap-2 border border-[#DEDEDE] rounded-full px-3 py-1.5 font-sans text-[14px] text-[#121212] bg-white">
            {c.logoUrl ? (
              <Image src={c.logoUrl} alt="" width={18} height={18} className="object-contain" />
            ) : (
              <span
                aria-hidden
                className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-[#F1F1F1] text-[10px] font-semibold text-[#666666]"
              >
                {c.name.trim().charAt(0).toUpperCase()}
              </span>
            )}
            {c.name}
          </span>
        )
        // El sitio web manda: logo y nombre abren la web de la entidad en otra
        // pestaña. Sin web, cae a su ficha del Radar (si existe).
        const web = safeWebsite(c.websiteUrl)
        if (web) {
          return (
            <a
              key={c.id}
              href={web}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${c.name} (abre su sitio web en otra pestaña)`}
              className="hover:opacity-80"
            >
              {chip}
            </a>
          )
        }
        if (c.radarDealId) {
          return (
            <Link key={c.id} href={`/radar#deal-${c.radarDealId}`} className="hover:opacity-80">
              {chip}
            </Link>
          )
        }
        return <span key={c.id}>{chip}</span>
      })}
    </div>
  )
}

function safeWebsite(url: string | null): string | null {
  if (!url) return null
  try {
    const u = new URL(url.trim())
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null
  } catch {
    return null
  }
}
