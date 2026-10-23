import { getAllRadarDeals } from '@/lib/radar'

export type RadarStat = { label: string; value: string }

// "$5.4M" → 5_400_000, "$800K" → 800_000. Si el label no es parseable, null:
// preferimos omitir el indicador de capital antes que mostrar un total falso.
function parseAmountUsd(label: string): number | null {
  const m = label.match(/([\d.,]+)\s*([KMB])\b/i)
  if (!m) return null
  const n = parseFloat(m[1].replace(/,/g, ''))
  if (Number.isNaN(n)) return null
  const mult = { K: 1e3, M: 1e6, B: 1e9 }[m[2].toUpperCase() as 'K' | 'M' | 'B']
  return n * mult
}

function formatUsd(n: number): string {
  if (n >= 1e9) return `US$${+(n / 1e9).toFixed(1)}B`
  if (n >= 1e6) return `US$${+(n / 1e6).toFixed(1)}M`
  return `US$${Math.round(n / 1e3)}K`
}

// Indicadores reales del radar para la portada. Nada inventado: sin datos, sin franja.
export async function getRadarStats(): Promise<RadarStat[]> {
  const deals = await getAllRadarDeals()
  if (deals.length === 0) return []

  const amounts = deals.map((d) => parseAmountUsd(d.amountLabel))
  const parsed = amounts.filter((a): a is number => a !== null)
  const countries = new Set(deals.map((d) => d.countryName).filter(Boolean))

  const stats: RadarStat[] = []
  if (parsed.length === deals.length) {
    stats.push({ label: 'Capital en el radar', value: formatUsd(parsed.reduce((a, b) => a + b, 0)) })
  }
  stats.push({ label: deals.length === 1 ? 'Ronda activa' : 'Rondas activas', value: String(deals.length) })
  stats.push({ label: countries.size === 1 ? 'País' : 'Países', value: String(countries.size) })
  return stats
}
