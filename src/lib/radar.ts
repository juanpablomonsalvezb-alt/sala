import { createClient } from '@/lib/supabase/server'

export type RadarDeal = {
  id: string
  countryName: string
  flagEmoji: string
  amountLabel: string
  startupName: string
  stage: string
}

function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
  return (
    !url.includes('placeholder') &&
    url.startsWith('https://') &&
    !key.includes('placeholder') &&
    key.length > 20
  )
}

// Radar de funding del home — filas activas, lectura pública. Editado por
// Nebbuler Oficial en /dashboard/radar. Si no hay filas, el home cae de
// vuelta a su layout sin la grilla — ver src/app/page.tsx.
export async function getRadarDeals(limit = 4): Promise<RadarDeal[]> {
  if (!isSupabaseConfigured()) return []

  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('sala_radar_deals')
      .select('id, country_name, flag_emoji, amount_label, startup_name, stage')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .limit(limit)

    if (!data) return []

    return data.map((row) => ({
      id: row.id,
      countryName: row.country_name,
      flagEmoji: row.flag_emoji,
      amountLabel: row.amount_label,
      startupName: row.startup_name,
      stage: row.stage,
    }))
  } catch {
    return []
  }
}
