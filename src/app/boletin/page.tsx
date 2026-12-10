import type { Metadata } from 'next'
import Link from 'next/link'
import Nav from '@/components/nav'
import { createServiceClient } from '@/lib/supabase/server'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Boletín | Nebbuler',
  description: 'Todas las ediciones del boletín de Nebbuler: columnas, Radar y nuevas startups del Semillero.',
  alternates: { canonical: 'https://nebbuler.com/boletin' },
}

export default async function BoletinArchivePage() {
  let editions: { number: number; subject: string; preheader: string | null; sent_at: string }[] = []
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (createServiceClient() as any)
      .from('sala_newsletter_editions')
      .select('number, subject, preheader, sent_at')
      .eq('status', 'sent')
      .order('number', { ascending: false })
    editions = data ?? []
  } catch (err) {
    console.error('[boletin] archive failed:', err)
  }

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />
      <main className="max-w-3xl mx-auto px-6 py-14">
        <h1 className="font-serif font-bold text-[clamp(32px,5vw,48px)] leading-[1.1] mb-3">Boletín.</h1>
        <p className="text-[15px] text-[#555] mb-10">Todas las ediciones, por si te perdiste alguna.</p>
        {editions.length === 0 ? (
          <p className="text-[15px] text-[#555]">Todavía no hemos enviado ninguna edición.</p>
        ) : (
          <ul className="divide-y divide-[#DDD] border-y border-[#DDD]">
            {editions.map((e) => (
              <li key={e.number}>
                <Link href={`/boletin/${e.number}`} className="block py-5 hover:text-[#E8521A]">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E8521A]">
                    Edición {e.number} · {new Date(e.sent_at).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                  <span className="block font-serif text-[22px] font-bold mt-1">{e.subject}</span>
                  {e.preheader && <span className="block text-[14px] text-[#555] mt-1">{e.preheader}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
