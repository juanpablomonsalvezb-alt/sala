'use client'

import { useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import type { RadarDeal } from '@/lib/radar'

// Más de ~8 barras con nombres largos ("Industria 4.0", "Venture Capital")
// se vuelve ilegible — el resto se agrupa en "Otros" en vez de agregar más
// categorías al eje.
const MAX_SECTORS = 8

type SectorRow = { sector: string; count: number; deals: RadarDeal[] }

function buildBreakdown(deals: RadarDeal[]): SectorRow[] {
  const bySector = new Map<string, RadarDeal[]>()
  for (const deal of deals) {
    const key = deal.sector?.trim() || 'Sin sector'
    if (!bySector.has(key)) bySector.set(key, [])
    bySector.get(key)!.push(deal)
  }

  let rows: SectorRow[] = Array.from(bySector, ([sector, items]) => ({
    sector,
    count: items.length,
    deals: items,
  })).sort((a, b) => b.count - a.count)

  if (rows.length > MAX_SECTORS) {
    const head = rows.slice(0, MAX_SECTORS - 1)
    const tailDeals = rows.slice(MAX_SECTORS - 1).flatMap((r) => r.deals)
    head.push({ sector: 'Otros', count: tailDeals.length, deals: tailDeals })
    rows = head
  }

  return rows.sort((a, b) => b.count - a.count)
}

export default function RadarSectorChart({ deals }: { deals: RadarDeal[] }) {
  const rows = useMemo(() => buildBreakdown(deals), [deals])
  if (rows.length === 0) return null

  const height = Math.max(180, rows.length * 44)

  return (
    <div className="bg-white border border-[#DEDEDE] p-6 mb-10">
      <p className="font-sans text-[10px] font-bold tracking-[0.2em] uppercase text-[#999] mb-1">
        {deals.length} rondas seguidas
      </p>
      <p className="font-serif text-[18px] font-bold text-[#121212] mb-5">
        Por sector
      </p>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={rows}
          layout="vertical"
          margin={{ top: 5, right: 24, left: 8, bottom: 5 }}
          barCategoryGap={10}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fontSize: 11, fontFamily: 'Arial, sans-serif', fill: '#999' }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="sector"
            width={110}
            tick={{ fontSize: 12, fontFamily: 'Arial, sans-serif', fill: '#121212' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<SectorTooltip />} cursor={{ fill: '#F6F4F1' }} />
          <Bar dataKey="count" radius={[0, 2, 2, 0]} maxBarSize={28}>
            {rows.map((row) => (
              <Cell key={row.sector} fill={row.sector === 'Otros' ? '#CCCCCC' : '#FF4F00'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function SectorTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: SectorRow }> }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  const shown = row.deals.slice(0, 6)
  const extra = row.deals.length - shown.length

  return (
    <div
      style={{
        border: '1px solid #DEDEDE',
        background: '#fff',
        padding: '10px 12px',
        fontFamily: 'Arial, sans-serif',
        maxWidth: 240,
      }}
    >
      <p style={{ fontSize: 12, fontWeight: 700, color: '#121212', margin: 0 }}>
        {row.sector} · {row.count} {row.count === 1 ? 'ronda' : 'rondas'}
      </p>
      <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none' }}>
        {shown.map((deal) => (
          <li key={deal.id} style={{ fontSize: 11, color: '#555', marginTop: 4, lineHeight: 1.4 }}>
            <span style={{ fontWeight: 700, color: '#121212' }}>{deal.startupName}</span>
            {' — '}
            {deal.stage} · {deal.amountLabel}
          </li>
        ))}
      </ul>
      {extra > 0 && (
        <p style={{ fontSize: 10, color: '#999', margin: '6px 0 0' }}>+{extra} más</p>
      )}
    </div>
  )
}
