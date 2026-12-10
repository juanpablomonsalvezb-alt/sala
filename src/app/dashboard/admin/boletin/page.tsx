import Link from 'next/link'
import { requireOfficial } from '@/lib/fundadores/server'
import { countActiveSubscribers, detectContent } from '@/lib/newsletter'
import { hasUnsubscribeSecret } from '@/lib/newsletter-token'
import BoletinClient from './_client'

export const dynamic = 'force-dynamic'
// El envío real corre como Server Action de esta página.
export const maxDuration = 300

export default async function AdminBoletinPage() {
  const { admin } = await requireOfficial()
  const [content, active, { data: editions }] = await Promise.all([
    detectContent(),
    countActiveSubscribers(),
    admin
      .from('sala_newsletter_editions')
      .select('number, subject, status, sent_at, recipients_count')
      .order('number', { ascending: false })
      .limit(8),
  ])

  return (
    <main className="flex-1 overflow-y-auto max-w-6xl w-full mx-auto px-6 py-10 font-sans text-[#121212]">
      <h1 className="font-serif font-bold text-[28px] mb-1">Boletín</h1>
      <p className="text-[13px] text-[#666] mb-6">
        Lo envías tú, cuando haya suficiente contenido nuevo. Suscriptores activos: <b>{active}</b>.{' '}
        <Link href="/boletin" className="underline">Ver archivo público</Link>
      </p>
      {!hasUnsubscribeSecret() && (
        <p role="alert" className="mb-6 border border-[#B42318] bg-[#FEF3F2] p-3 text-[13px] text-[#B42318]">
          Falta <code>UNSUBSCRIBE_SECRET</code> en las variables de entorno: puedes previsualizar y enviarte pruebas, pero el envío a suscriptores está bloqueado.
        </p>
      )}
      <BoletinClient
        since={content.since}
        nextNumber={content.nextNumber}
        candidates={content.candidates}
        editions={(editions ?? []) as { number: number; subject: string; status: string; sent_at: string | null; recipients_count: number }[]}
      />
    </main>
  )
}
