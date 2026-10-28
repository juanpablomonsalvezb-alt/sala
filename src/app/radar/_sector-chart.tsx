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
import { rankSectors, buildSectorColorMap, type SectorRow } from './_sector-colors'

export default function RadarSectorChart({ deals }: { deals: RadarDeal[] }) {
  const rows = useMemo(() => rankSectors(deals), [deals])
  const colors = useMemo(() => buildSectorColorMap(deals), [deals])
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
              <Cell key={row.sector} fill={colors.get(row.sector)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function SectorTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: SectorRow; color?: string }>
}) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  const color = payload[0].color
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
      <p style={{ fontSize: 12, fontWeight: 700, color: '#121212', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ width: 8, height: 8, borderRadius: 999, background: color, display: 'inline-block' }} />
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
