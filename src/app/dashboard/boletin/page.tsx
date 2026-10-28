import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import BoletinClient from './_client'

export default async function BoletinPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/entrar')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const { data: creator } = await db
    .from('sala_creators')
    .select('is_official')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!creator?.is_official) redirect('/dashboard')

  const [{ count: activeCount }, { count: unsubscribedCount }, { data: lastSent }] = await Promise.all([
    db.from('sala_newsletter_subscribers').select('id', { count: 'exact', head: true }).is('unsubscribed_at', null),
    db.from('sala_newsletter_subscribers').select('id', { count: 'exact', head: true }).not('unsubscribed_at', 'is', null),
    db
      .from('sala_newsletter_digest_log')
      .select('sent_at, recipients_count, posts_included, deals_included')
      .order('sent_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  return (
    <BoletinClient
      activeCount={activeCount ?? 0}
      unsubscribedCount={unsubscribedCount ?? 0}
      lastSent={lastSent ?? null}
    />
  )
}
