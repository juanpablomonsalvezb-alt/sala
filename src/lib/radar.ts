import { createClient } from '@/lib/supabase/server'
import { cleanUrl } from '@/lib/radar-shared'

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
  leadInvestor: string | null
  coInvestors: string[]
  postValuationUsd: number | null
  stakeSoldPct: number | null
  foundersStakePct: number | null
  useOfFunds: string | null
  sourceTitle: string | null
  sourceOutlet: string | null
  sourceUrl: string | null
  sourceDate: string | null
  columnUrl: string | null
}

// Lista explícita: lo que no está aquí no viaja al navegador. Las notas internas
// viven en sala_radar_deals_internal y esta librería no la consulta.
const BASE_COLUMNS =
  'id, country_name, flag_emoji, amount_label, startup_name, stage, sector, description, website_url, logo_url'
const DEAL_COLUMNS =
  `${BASE_COLUMNS}, announced_on, lead_investor, co_investors, post_valuation_usd, stake_sold_pct, ` +
  'founders_stake_pct, use_of_funds, source_title, source_outlet, source_url, source_date, column_url'
// Si una migración aún no corrió (42703), la portada y el Radar no se vacían.
const DEAL_COLUMNS_LEGACY = BASE_COLUMNS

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
    websiteUrl: cleanUrl(row.website_url) || null,
    logoUrl: row.logo_url ?? null,
    announcedOn: row.announced_on ?? null,
    leadInvestor: row.lead_investor ?? null,
    coInvestors: row.co_investors ?? [],
    postValuationUsd: row.post_valuation_usd ?? null,
    stakeSoldPct: row.stake_sold_pct ?? null,
    foundersStakePct: row.founders_stake_pct ?? null,
    useOfFunds: row.use_of_funds ?? null,
    sourceTitle: row.source_title ?? null,
    sourceOutlet: row.source_outlet ?? null,
    sourceUrl: cleanUrl(row.source_url) || null,
    sourceDate: row.source_date ?? null,
    columnUrl: cleanUrl(row.column_url) || null,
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
