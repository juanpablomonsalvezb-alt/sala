import {
  BLOCKED_SOURCE_DOMAINS,
  COLUMN_COUNTRIES,
  COLUMN_SECTORS,
  COLUMN_STAGES,
  SOURCE_KINDS,
  type SourceKind,
} from './column-taxonomy'

export type ColumnSource = {
  title: string
  publisher: string
  url: string
  sourceDate: string // YYYY-MM-DD o ''
  kind: SourceKind | ''
  isOwn?: boolean // fuente primaria propia (entrevista, correo, documento): sin URL
  isPublic?: boolean // false: solo se ve en el administrador
  internalRef?: string // nunca se publica
  consultedAt?: string // YYYY-MM-DD o ''
}

export type ColumnDraft = {
  title: string
  subtitle: string
  coverImageUrl: string
  coverAlt: string
  summary: string[] // 3 frases
  columnKind: 'analisis' | 'opinion'
  factDate: string // YYYY-MM-DD o ''
  factDateConfirmed: boolean
  country: string
  sectorMain: string
  sectorsExtra: string[]
  stage: string
  sources: ColumnSource[]
  mentions: { name: string; websiteUrl: string | null }[]
}

// anchor = id del campo en el editor, para el enlace "ir al campo".
export type ColumnIssue = { field: string; anchor: string; message: string }

export const SUBTITLE_MIN = 40
export const SUBTITLE_MAX = 220
export const SUMMARY_LINE_MAX = 140
export const FACT_STALE_DAYS = 14

export function isHttpsUrl(value: string): boolean {
  try {
    const u = new URL(value.trim())
    return u.protocol === 'https:' && u.hostname.includes('.')
  } catch {
    return false
  }
}

export function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value.trim())
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.')
  } catch {
    return false
  }
}

export function sourceDomain(url: string): string | null {
  try {
    return new URL(url.trim()).hostname.toLowerCase().replace(/^www\./, '')
  } catch {
    return null
  }
}

export function isBlockedDomain(url: string, blocked: readonly string[] = BLOCKED_SOURCE_DOMAINS): boolean {
  const host = sourceDomain(url)
  if (!host) return false
  return blocked.some((d) => host === d || host.endsWith(`.${d}`))
}

function normalizeUrl(url: string): string {
  const host = sourceDomain(url) ?? url.trim().toLowerCase()
  try {
    const u = new URL(url.trim())
    return `${host}${u.pathname.replace(/\/+$/, '')}${u.search}`
  } catch {
    return host
  }
}

export function daysBetween(fromIso: string, to: Date): number {
  const from = new Date(`${fromIso}T00:00:00`)
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate())
  return Math.round((end.getTime() - from.getTime()) / 86_400_000)
}

export function validateColumn(d: ColumnDraft, today: Date = new Date()): ColumnIssue[] {
  const out: ColumnIssue[] = []
  const add = (field: string, anchor: string, message: string) => out.push({ field, anchor, message })

  if (!d.title.trim()) add('title', 'field-title', 'Falta el título.')

  const sub = d.subtitle.trim()
  if (!sub) add('subtitle', 'field-subtitle', 'Falta la bajada.')
  else if (sub.length < SUBTITLE_MIN || sub.length > SUBTITLE_MAX)
    add('subtitle', 'field-subtitle', `La bajada debe tener entre ${SUBTITLE_MIN} y ${SUBTITLE_MAX} caracteres (ahora ${sub.length}).`)

  if (!d.coverImageUrl.trim()) add('cover', 'field-cover', 'Falta la portada.')
  if (!d.coverAlt.trim()) add('coverAlt', 'field-cover-alt', 'Falta el texto alternativo de la portada.')

  const lines = d.summary.map((s) => s.trim())
  if (lines.length !== 3 || lines.some((s) => !s))
    add('summary', 'field-summary', 'El resumen necesita exactamente 3 frases: qué pasó, por qué importa y qué mirar ahora.')
  else if (lines.some((s) => s.length > SUMMARY_LINE_MAX))
    add('summary', 'field-summary', `Cada frase del resumen puede tener hasta ${SUMMARY_LINE_MAX} caracteres.`)

  if (!d.factDate) add('factDate', 'field-fact-date', 'Falta la fecha del hecho (cuándo ocurrió la noticia).')
  else if (daysBetween(d.factDate, today) > FACT_STALE_DAYS && !d.factDateConfirmed)
    add('factDate', 'field-fact-date', `El hecho tiene más de ${FACT_STALE_DAYS} días: marca "Confirmo que sigue vigente".`)

  // País y mencionados son opcionales (columnas generales u de opinión). Si se indica país, debe ser de la lista.
  if (d.country && !(COLUMN_COUNTRIES as readonly string[]).includes(d.country))
    add('country', 'field-country', 'El país elegido no es válido.')
  if (!d.sectorMain || !(COLUMN_SECTORS as readonly string[]).includes(d.sectorMain))
    add('sector', 'field-sector', 'Falta el sector principal.')
  // La etapa es opcional (hay columnas generales, p. ej. el lanzamiento de un modelo de IA).
  // Si se indica, debe ser una de la lista.
  if (d.stage && !(COLUMN_STAGES as readonly string[]).includes(d.stage))
    add('stage', 'field-stage', 'La etapa elegida no es válida.')

  // Fuentes
  const filled = d.sources.filter((s) => s.url.trim() || s.title.trim())
  if (filled.length < 2) add('sources', 'field-sources', 'Se necesitan al menos 2 fuentes.')
  const seen = new Set<string>()
  let hasReliable = false
  filled.forEach((s, i) => {
    const n = i + 1
    if (!s.title.trim()) add('sources', 'field-sources', `Fuente ${n}: falta el título.`)
    if (s.isOwn) {
      if (s.kind !== 'primaria') add('sources', 'field-sources', `Fuente ${n}: una fuente propia debe ser primaria.`)
      if (!s.sourceDate) add('sources', 'field-sources', `Fuente ${n}: falta la fecha.`)
      if (!s.internalRef?.trim()) add('sources', 'field-sources', `Fuente ${n}: falta la referencia interna.`)
    }
    if (s.isOwn && !s.url.trim()) { /* una fuente propia no necesita URL */ }
    else if (!s.url.trim() || !isHttpsUrl(s.url)) add('sources', 'field-sources', `Fuente ${n}: la URL debe ser válida y empezar con https://.`)
    else {
      if (isBlockedDomain(s.url)) add('sources', 'field-sources', `Fuente ${n}: Fuente no permitida por política editorial.`)
      const key = normalizeUrl(s.url)
      if (seen.has(key)) add('sources', 'field-sources', `Fuente ${n}: la URL está repetida.`)
      seen.add(key)
    }
    if (!s.kind || !SOURCE_KINDS.some((k) => k.value === s.kind)) add('sources', 'field-sources', `Fuente ${n}: falta el tipo.`)
    if (s.kind === 'primaria' || s.kind === 'prensa') hasReliable = true
  })
  if (filled.length >= 2 && !hasReliable)
    add('sources', 'field-sources', 'Al menos una fuente debe ser primaria o de prensa. Con solo "declarado" no se publica.')

  return out
}
