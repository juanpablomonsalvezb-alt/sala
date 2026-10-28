import type { RadarDeal } from '@/lib/radar'

// Paleta categórica validada (CVD-safe, run contra scripts/validate_palette.js
// del skill de dataviz: lightness band, chroma floor, separación CVD y de
// visión normal todas en PASS). El naranja de marca (#FF4F00) queda afuera a
// propósito — es el acento reservado para CTA/identidad en el resto del
// sitio, mezclarlo acá como "un sector más" le quita significado.
const SECTOR_PALETTE = [
  '#2563EB', // azul
  '#059669', // verde
  '#7C3AED', // violeta
  '#DC2626', // rojo
  '#0891B2', // cian
  '#CA8A04', // ámbar
  '#DB2777', // magenta
]
const OTHER_COLOR = '#9CA3AF'

// Mismo tope y misma lógica de "Otros" que el gráfico de barras — así el
// color de un sector es idéntico en el gráfico y en las tarjetas de abajo.
export const MAX_SECTORS = 8

export type SectorRow = { sector: string; count: number; deals: RadarDeal[] }

export function rankSectors(deals: RadarDeal[]): SectorRow[] {
  const bySector = new Map<string, RadarDeal[]>()
  for (const deal of deals) {
    const key = deal.sector?.trim() || 'Sin sector'
    if (!bySector.has(key)) bySector.set(key, [])
    bySector.get(key)!.push(deal)
  }

  let rows = Array.from(bySector, ([sector, items]) => ({ sector, count: items.length, deals: items })).sort(
    (a, b) => b.count - a.count
  )

  if (rows.length > MAX_SECTORS) {
    const head = rows.slice(0, MAX_SECTORS - 1)
    const tailDeals = rows.slice(MAX_SECTORS - 1).flatMap((r) => r.deals)
    head.push({ sector: 'Otros', count: tailDeals.length, deals: tailDeals })
    rows = head
  }

  return rows.sort((a, b) => b.count - a.count)
}

export function buildSectorColorMap(deals: RadarDeal[]): Map<string, string> {
  const ranked = rankSectors(deals)
  const map = new Map<string, string>()
  let i = 0
  for (const row of ranked) {
    if (row.sector === 'Otros' || row.sector === 'Sin sector') {
      map.set(row.sector, OTHER_COLOR)
    } else {
      map.set(row.sector, SECTOR_PALETTE[i % SECTOR_PALETTE.length])
      i++
    }
  }
  return map
}

export function sectorColor(map: Map<string, string>, sector: string | null): string {
  const key = sector?.trim() || 'Sin sector'
  return map.get(key) ?? OTHER_COLOR
}
