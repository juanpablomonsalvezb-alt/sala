import { createClient } from '@/lib/supabase/server'

export type RadarDeal = {
  id: string
  countryName: string
  flagEmoji: string
  amountLabel: string
  startupName: string
  stage: string
  sector: string | null
  description: string | null
  websiteUrl: string | null
  logoUrl: string | null
  announcedOn: string | null
}

const DEAL_COLUMNS =
  'id, country_name, flag_emoji, amount_label, startup_name, stage, sector, description, website_url, logo_url, announced_on'
// Sin announced_on: si la migración aún no corrió (42703), la portada no se vacía.
const DEAL_COLUMNS_LEGACY = DEAL_COLUMNS.replace(', announced_on', '')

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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toRadarDeal(row: any): RadarDeal {
  return {
    id: row.id,
    countryName: row.country_name,
    flagEmoji: row.flag_emoji,
    amountLabel: row.amount_label,
    startupName: row.startup_name,
    stage: row.stage,
    sector: row.sector ?? null,
    description: row.description ?? null,
    websiteUrl: row.website_url ?? null,
    logoUrl: row.logo_url ?? null,
    announcedOn: row.announced_on ?? null,
  }
}

// Radar de funding del home — filas activas, lectura pública. Editado por
// Nebbuler Oficial en /dashboard/radar. Si no hay filas, el home cae de
// vuelta a su layout sin la grilla — ver src/app/page.tsx.
export async function getRadarDeals(limit = 4): Promise<RadarDeal[]> {
  if (!isSupabaseConfigured()) return []

  try {
    const supabase = await createClient()
    const query = (cols = DEAL_COLUMNS) =>
      supabase.from('sala_radar_deals').select(cols).eq('is_active', true)
    // Primero las elegidas a mano para la portada; el resto por sort_order.
    let { data, error } = await query()
      .order('home_position', { ascending: true, nullsFirst: false })
      .order('sort_order', { ascending: true })
      .limit(limit)
    // 42703 = la columna home_position aún no existe: no vaciar la portada.
    if (error?.code === '42703') {
      ;({ data, error } = await query(DEAL_COLUMNS_LEGACY).order('sort_order', { ascending: true }).limit(limit))
    }

    if (error) {
      console.error('[radar] getRadarDeals failed:', error)
      return []
    }
    if (!data) return []

    return data.map(toRadarDeal)
  } catch (err) {
    console.error('[radar] getRadarDeals unexpected error:', err)
    return []
  }
}

// Directorio público completo (/radar) — todas las filas activas, sin
// límite, para filtrar por país/sector/etapa en el cliente.
export async function getAllRadarDeals(): Promise<RadarDeal[]> {
  if (!isSupabaseConfigured()) return []

  try {
    const supabase = await createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let { data, error } = (await supabase
      .from('sala_radar_deals')
      .select(DEAL_COLUMNS)
      .eq('is_active', true)
      .order('announced_on', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })) as any
    if (error?.code === '42703') {
      ;({ data, error } = await supabase
        .from('sala_radar_deals')
        .select(DEAL_COLUMNS_LEGACY)
        .eq('is_active', true)
        .order('created_at', { ascending: false }))
    }

    if (error) {
      console.error('[radar] getAllRadarDeals failed:', error)
      return []
    }
    if (!data) return []

    return data.map(toRadarDeal)
  } catch (err) {
    console.error('[radar] getAllRadarDeals unexpected error:', err)
    return []
  }
}
