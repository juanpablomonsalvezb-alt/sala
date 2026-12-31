import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import RadarClient from './_client'

export default async function RadarPage() {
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

  const [{ data: deals }, { data: internal }] = await Promise.all([
    db.from('sala_radar_deals').select('*').order('sort_order', { ascending: true }),
    db.from('sala_radar_deals_internal').select('*'),
  ])
  const byDeal = new Map((internal ?? []).map((r: { deal_id: string }) => [r.deal_id, r]))
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows = (deals ?? []).map((d: any) => ({ ...d, internal: byDeal.get(d.id) ?? null }))

  return <RadarClient initialDeals={rows} />
}
