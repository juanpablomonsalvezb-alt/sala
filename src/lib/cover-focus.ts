export type CoverFocus = { x: number; y: number }

export const DEFAULT_COVER_FOCUS: CoverFocus = { x: 50, y: 0 }

// Acepta lo que venga de la base o del formulario y lo deja en 0-100 entero.
export function clampFocus(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.min(100, Math.max(0, Math.round(n)))
}

// Estilo para next/image y <img>: reemplaza a la clase object-top.
export function coverObjectPosition(x?: number | null, y?: number | null) {
  return { objectPosition: `${clampFocus(x, 50)}% ${clampFocus(y, 0)}%` }
}
