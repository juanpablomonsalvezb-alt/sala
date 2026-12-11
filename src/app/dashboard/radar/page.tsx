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

  const { data: deals } = await db
    .from('sala_radar_deals')
    .select('id, country_name, flag_emoji, amount_label, startup_name, stage, sort_order, is_active, sector, description, website_url, logo_url, announced_on, home_position')
    .order('sort_order', { ascending: true })

  return <RadarClient initialDeals={deals ?? []} />
}
