import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Nav from '@/components/nav'
import { createServiceClient } from '@/lib/supabase/server'

export const revalidate = 300

type Edition = {
  number: number
  subject: string
  preheader: string | null
  html: string
  items: { type: string; imageUrl: string | null }[]
}

async function getEdition(raw: string): Promise<Edition | null> {
  const number = Number(raw)
  if (!Number.isInteger(number) || number < 1) return null
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (createServiceClient() as any)
      .from('sala_newsletter_editions')
      .select('number, subject, preheader, html, items')
      .eq('number', number)
      .eq('status', 'sent')
      .maybeSingle()
    return (data as Edition | null) ?? null
  } catch (err) {
    console.error('[boletin] edition failed:', err)
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ numero: string }> }): Promise<Metadata> {
  const { numero } = await params
  const e = await getEdition(numero)
  if (!e) return { title: 'Boletín | Nebbuler' }
  const firstCover = e.items?.find((i) => i.type === 'columna' && i.imageUrl)?.imageUrl ?? '/og-default-v2.png'
  const url = `https://nebbuler.com/boletin/${e.number}`
  return {
    title: `${e.subject} | Nebbuler`,
    description: e.preheader || 'Boletín de Nebbuler: startups, tecnología y negocios de LATAM.',
    alternates: { canonical: url },
    openGraph: { title: e.subject, description: e.preheader ?? undefined, url, type: 'article', images: [{ url: firstCover, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title: e.subject, images: [firstCover] },
  }
}

export default async function EditionPage({ params }: { params: Promise<{ numero: string }> }) {
  const { numero } = await params
  const e = await getEdition(numero)
  if (!e) notFound()

  return (
    <div className="min-h-screen bg-[#F6F4F1] text-[#111]">
      <Nav />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <Link href="/boletin" className="text-[13px] font-bold text-[#E8521A]">← Todas las ediciones</Link>
        <h1 className="font-serif font-bold text-[28px] my-4">{e.subject}</h1>
        <iframe
          title={`Boletín de Nebbuler, edición ${e.number}`}
          srcDoc={e.html}
          sandbox="allow-popups allow-popups-to-escape-sandbox"
          className="w-full h-[85vh] border border-[#DDD] bg-[#0D0D0D]"
        />
      </main>
    </div>
  )
}
