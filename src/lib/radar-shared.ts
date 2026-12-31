// Reglas del Radar que comparten la página pública, el admin y el servidor.
// Sin dependencias de servidor: se puede importar desde componentes de cliente.

export const SECTORS = [
  'Fintech', 'AI', 'SaaS', 'Edtech', 'Proptech', 'Healthtech',
  'E-commerce', 'Logística', 'Agtech', 'EnergyTech', 'Industria 4.0', 'Venture Capital', 'Otro',
]

export const UNDISCLOSED = 'No revelado'

export const STAGES = [
  'Pre-Seed', 'Seed', 'Seed Extension', 'Pre-Serie A', 'Serie A', 'Serie B', 'Serie C',
  'Serie D', 'Serie E o posterior', 'Growth', 'Venture Debt', UNDISCLOSED,
]

export const COUNTRIES: Record<string, string> = {
  Argentina: '🇦🇷', Bolivia: '🇧🇴', Brasil: '🇧🇷', Chile: '🇨🇱', Colombia: '🇨🇴', 'Costa Rica': '🇨🇷',
  Cuba: '🇨🇺', Ecuador: '🇪🇨', 'El Salvador': '🇸🇻', Guatemala: '🇬🇹', Honduras: '🇭🇳', México: '🇲🇽',
  Nicaragua: '🇳🇮', Panamá: '🇵🇦', Paraguay: '🇵🇾', Perú: '🇵🇪', 'Puerto Rico': '🇵🇷',
  'República Dominicana': '🇩🇴', Uruguay: '🇺🇾', Venezuela: '🇻🇪',
}

export const MAX_DESCRIPTION = 280

export interface RadarDealInput {
  startupName: string
  websiteUrl: string
  countryName: string
  flagEmoji: string
  sector: string
  stage: string
  amountUsd: string
  amountUndisclosed: boolean
  amountLabel: string // monto ya publicado de rondas antiguas
  announcedOn: string // AAAA-MM-DD
  description: string
  leadInvestor: string
  coInvestors: string // separados por punto y coma
  postValuationUsd: string
  stakeSoldPct: string
  foundersStakePct: string
  useOfFunds: string
  sourceTitle: string
  sourceOutlet: string
  sourceUrl: string
  sourceDate: string
  source2Title: string
  source2Outlet: string
  source2Url: string
  source2Date: string
  columnUrl: string
  tags: string // separadas por coma
  notes: string
  consultedOn: string
  logoUrl: string
  sortOrder: number
  isActive: boolean
}

export const EMPTY_DEAL: RadarDealInput = {
  startupName: '', websiteUrl: '', countryName: '', flagEmoji: '', sector: '', stage: '',
  amountUsd: '', amountUndisclosed: false, amountLabel: '', announcedOn: '', description: '',
  leadInvestor: '', coInvestors: '', postValuationUsd: '', stakeSoldPct: '', foundersStakePct: '',
  useOfFunds: '', sourceTitle: '', sourceOutlet: '', sourceUrl: '', sourceDate: '',
  source2Title: '', source2Outlet: '', source2Url: '', source2Date: '', columnUrl: '',
  tags: '', notes: '', consultedOn: '', logoUrl: '', sortOrder: 0, isActive: true,
}

// ─── Enlaces ──────────────────────────────────────────────────────────────────

const TRACKING = /^(utm_.*|fbclid|gclid|dclid|gbraid|wbraid|msclkid|yclid|twclid|ttclid|igshid|mc_cid|mc_eid|_hsenc|_hsmi|ref_src)$/i

/** '' si está vacío, null si no es un enlace web; si no, https y sin seguimiento. */
export function cleanUrl(value: string | null | undefined): string | null {
  let url = (value ?? '').trim()
  if (!url) return ''
  if (/\s/.test(url)) return null
  if (/^https?:\/\//i.test(url)) url = url.replace(/^https?:/i, 'https:')
  else if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(url)) return null // javascript:, mailto:…
  else url = `https://${url.replace(/^\/+/, '')}`
  try {
    const parsed = new URL(url)
    if (!parsed.hostname.includes('.') || parsed.username || parsed.password) return null
    const tracking = [...parsed.searchParams.keys()].filter((k) => TRACKING.test(k))
    tracking.forEach((k) => parsed.searchParams.delete(k))
    return parsed.toString()
  } catch {
    return null
  }
}

// ─── Números, fechas y textos ─────────────────────────────────────────────────

const plain = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[\s-]+/g, ' ').trim()

export function matchOption(value: string, options: string[]): string | null {
  return options.find((o) => plain(o) === plain(value)) ?? null
}

/** Entero en dólares. Admite separadores de miles; cualquier otra cosa es null. */
export function parseUsd(value: string): number | null {
  const v = value.trim()
  if (!/^(\d+|\d{1,3}(\.\d{3})+|\d{1,3}(,\d{3})+)$/.test(v)) return null
  const n = Number(v.replace(/[.,]/g, ''))
  return n > 0 && Number.isSafeInteger(n) ? n : null
}

export function parsePct(value: string): number | null {
  const v = value.trim().replace(',', '.')
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(v)) return null
  const n = Number(v)
  return n <= 100 ? n : null
}

export function validDate(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T12:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}

export function formatUsd(n: number): string {
  const short = (x: number) => String(Number(x.toFixed(2)))
  if (n >= 1e9) return `US$${short(n / 1e9)}B`
  if (n >= 999_500) return `US$${short(n / 1e6)}M`
  if (n >= 1e3) return `US$${Math.round(n / 1e3)}K`
  return `US$${n}`
}

export const splitList = (value: string, separator: ';' | ',') =>
  value.split(separator).map((s) => s.trim()).filter(Boolean)

// ─── Pegar ronda ──────────────────────────────────────────────────────────────

const PASTE_KEYS: Record<string, keyof RadarDealInput> = {
  EMPRESA: 'startupName', SITIO: 'websiteUrl', PAIS: 'countryName', SECTOR: 'sector', ETAPA: 'stage',
  MONTO_USD: 'amountUsd', FECHA_RONDA: 'announcedOn', DESCRIPCION: 'description', LIDER: 'leadInvestor',
  COINVERSIONISTAS: 'coInvestors', VALORIZACION_POST_USD: 'postValuationUsd',
  PARTICIPACION_VENDIDA: 'stakeSoldPct', PARTICIPACION_FUNDADORES: 'foundersStakePct',
  DESTINO: 'useOfFunds', FUENTE_TITULO: 'sourceTitle', FUENTE_MEDIO: 'sourceOutlet',
  FUENTE_URL: 'sourceUrl', FUENTE_FECHA: 'sourceDate', FUENTE2_TITULO: 'source2Title',
  FUENTE2_MEDIO: 'source2Outlet', FUENTE2_URL: 'source2Url', FUENTE2_FECHA: 'source2Date',
  COLUMNA_URL: 'columnUrl', ETIQUETAS: 'tags', NOTAS: 'notes',
}

export interface ParsedPaste {
  /** Solo los campos que venían con valor y se pudieron leer. */
  values: Partial<RadarDealInput>
  /** Lo que no se pudo usar: el usuario lo completa a mano. */
  issues: { field: keyof RadarDealInput | null; message: string }[]
}

export function parsePaste(text: string): ParsedPaste {
  const raw = new Map<string, string>()
  const issues: ParsedPaste['issues'] = []
  let last = ''
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*([\p{L}0-9_]+)\s*:(.*)$/u.exec(line)
    const key = m ? m[1].normalize('NFD').replace(/\p{Diacritic}/gu, '').toUpperCase() : ''
    if (m && PASTE_KEYS[key]) {
      if (raw.has(key)) issues.push({ field: PASTE_KEYS[key], message: `${key} viene repetido: se usó el primero.` })
      else raw.set(key, m[2].trim())
      last = key
    } else if (line.trim()) {
      // Solo NOTAS admite varias líneas.
      if (last === 'NOTAS') raw.set('NOTAS', `${raw.get('NOTAS')}\n${line.trim()}`.trim())
      else issues.push({ field: null, message: `Línea no reconocida: «${line.trim().slice(0, 80)}»` })
    }
  }

  const values: Record<string, string | boolean> = {}
  for (const [key, value] of raw) {
    if (!value) continue
    const field = PASTE_KEYS[key]
    const reject = (why: string) => issues.push({ field, message: `${key}: «${value.slice(0, 80)}» ${why}` })

    if (field === 'countryName' || field === 'sector' || field === 'stage') {
      const options = field === 'countryName' ? Object.keys(COUNTRIES) : field === 'sector' ? SECTORS : STAGES
      const match = matchOption(value, options)
      if (!match) reject('no está en la lista del Radar. Elige uno.')
      else {
        values[field] = match
        if (field === 'countryName') values.flagEmoji = COUNTRIES[match]
      }
    } else if (field === 'amountUsd' && plain(value) === plain(UNDISCLOSED)) {
      values.amountUndisclosed = true
    } else if (field === 'amountUsd' || field === 'postValuationUsd') {
      const n = parseUsd(value)
      if (n === null) reject('no es un número. Escríbelo a mano.')
      else values[field] = String(n)
    } else if (field === 'stakeSoldPct' || field === 'foundersStakePct') {
      const n = parsePct(value)
      if (n === null) reject('no es un porcentaje entre 0 y 100.')
      else values[field] = String(n)
    } else if (field === 'announcedOn' || field === 'sourceDate' || field === 'source2Date') {
      if (!validDate(value)) reject('no es una fecha AAAA-MM-DD.')
      else values[field] = value
    } else if (field === 'websiteUrl' || field === 'sourceUrl' || field === 'source2Url' || field === 'columnUrl') {
      const url = cleanUrl(value)
      if (!url) reject('no es un enlace válido.')
      else values[field] = url
    } else {
      values[field] = value
    }
  }
  return { values: values as Partial<RadarDealInput>, issues }
}

// ─── Avisos (no bloquean) y errores (bloquean) ────────────────────────────────

export type ExistingDeal = { id: string; startupName: string; announcedOn: string | null }

const DAY = 86_400_000
const dayNumber = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY)

export function dealWarnings(
  input: RadarDealInput,
  others: ExistingDeal[],
  editingId: string | null,
  today: string
): string[] {
  const warnings: string[] = []
  const name = plain(input.startupName)
  const date = validDate(input.announcedOn) ? input.announcedOn : null

  const twin = name && others.find((d) =>
    d.id !== editingId && plain(d.startupName) === name &&
    (!date || !d.announcedOn || Math.abs(dayNumber(date) - dayNumber(d.announcedOn)) <= 30))
  if (twin) warnings.push(`Parece repetida: ya hay una ronda de ${twin.startupName}${twin.announcedOn ? ` del ${twin.announcedOn}` : ''}.`)

  if (date) {
    const age = dayNumber(today) - dayNumber(date)
    if (age < 0) warnings.push('La fecha de la ronda es futura.')
    else if (age > 30) warnings.push(`La fecha de la ronda tiene ${age} días (más de 30).`)
  }

  const amount = input.amountUndisclosed ? null : parseUsd(input.amountUsd)
  const valuation = parseUsd(input.postValuationUsd)
  const stake = parsePct(input.stakeSoldPct)
  if (amount && valuation && stake !== null) {
    const implied = (amount / valuation) * 100
    if (Math.abs(implied - stake) > 2) {
      warnings.push(`Monto ÷ valorización da ${implied.toFixed(1)}%, y la participación vendida dice ${stake}%.`)
    }
  }
  return warnings
}

const URL_FIELDS = [
  ['websiteUrl', 'El sitio'], ['sourceUrl', 'El enlace de la fuente'],
  ['source2Url', 'El enlace de la fuente secundaria'], ['columnUrl', 'El enlace de la columna'],
] as const

/** Primer motivo por el que no se puede guardar, o null. */
export function dealError(input: RadarDealInput, isNew: boolean): string | null {
  if (!input.startupName.trim()) return 'Falta la empresa.'
  if (!input.countryName.trim()) return 'Falta el país.'
  if (!validDate(input.announcedOn)) return 'Falta la fecha en que se hizo pública la ronda.'
  if (!input.amountUndisclosed && input.amountUsd.trim() && parseUsd(input.amountUsd) === null) return 'El monto debe ser solo un número.'
  if (!input.amountUndisclosed && !input.amountUsd.trim() && !input.amountLabel) return 'Falta el monto (o márcalo como No revelado).'
  if (input.postValuationUsd.trim() && parseUsd(input.postValuationUsd) === null) return 'La valorización debe ser solo un número.'
  for (const [v, label] of [[input.stakeSoldPct, 'La participación vendida'], [input.foundersStakePct, 'La participación de los fundadores']]) {
    if (v.trim() && parsePct(v) === null) return `${label} debe ser un número entre 0 y 100.`
  }
  for (const [field, label] of URL_FIELDS) {
    if (cleanUrl(input[field]) === null) return `${label} no es un enlace válido.`
  }
  for (const [v, label] of [[input.sourceDate, 'La fecha de la fuente'], [input.source2Date, 'La fecha de la fuente secundaria'], [input.consultedOn, 'La fecha de consulta']]) {
    if (v && !validDate(v)) return `${label} no es válida.`
  }
  if (!isNew) return null

  // Obligatorio solo para rondas nuevas: las antiguas siguen como están.
  if (!(input.countryName in COUNTRIES)) return 'Elige el país de la lista.'
  if (!SECTORS.includes(input.sector)) return 'Elige el sector.'
  if (!STAGES.includes(input.stage)) return 'Elige la etapa (o No revelado).'
  if (!input.description.trim()) return 'Falta la descripción.'
  if (input.description.trim().length > MAX_DESCRIPTION) return `La descripción tiene más de ${MAX_DESCRIPTION} caracteres.`
  if (!input.sourceOutlet.trim() || !input.sourceUrl.trim()) return 'Falta la fuente principal (medio y enlace).'
  return null
}

// ─── Filas de la base ─────────────────────────────────────────────────────────

const text = (v: string, max: number) => v.trim().slice(0, max) || null
const list = (v: string, separator: ';' | ',') => splitList(v, separator).slice(0, 30).map((s) => s.slice(0, 80))

export function toPublicRow(input: RadarDealInput) {
  const amount = input.amountUndisclosed ? null : parseUsd(input.amountUsd)
  const co = list(input.coInvestors, ';')
  return {
    country_name: input.countryName.trim().slice(0, 60),
    flag_emoji: input.flagEmoji.trim().slice(0, 8),
    amount_label: input.amountUndisclosed
      ? UNDISCLOSED
      : amount ? formatUsd(amount) : input.amountLabel.slice(0, 20),
    amount_usd: amount,
    startup_name: input.startupName.trim().slice(0, 80),
    stage: input.stage.trim().slice(0, 40),
    sort_order: input.sortOrder,
    is_active: input.isActive,
    sector: text(input.sector, 40),
    description: text(input.description, MAX_DESCRIPTION),
    website_url: cleanUrl(input.websiteUrl) || null,
    logo_url: text(input.logoUrl, 500),
    announced_on: input.announcedOn,
    lead_investor: text(input.leadInvestor, 120),
    co_investors: co.length ? co : null,
    post_valuation_usd: parseUsd(input.postValuationUsd),
    stake_sold_pct: parsePct(input.stakeSoldPct),
    founders_stake_pct: parsePct(input.foundersStakePct),
    use_of_funds: text(input.useOfFunds, 300),
    source_title: text(input.sourceTitle, 200),
    source_outlet: text(input.sourceOutlet, 80),
    source_url: cleanUrl(input.sourceUrl) || null,
    source_date: input.sourceDate || null,
    column_url: cleanUrl(input.columnUrl) || null,
  }
}

export function toInternalRow(dealId: string, input: RadarDealInput) {
  return {
    deal_id: dealId,
    tags: list(input.tags, ','),
    notes: text(input.notes, 4000),
    consulted_on: input.consultedOn || null,
    source2_title: text(input.source2Title, 200),
    source2_outlet: text(input.source2Outlet, 80),
    source2_url: cleanUrl(input.source2Url) || null,
    source2_date: input.source2Date || null,
  }
}

export type PublicDealRow = ReturnType<typeof toPublicRow> & { id: string; home_position: number | null }
export type InternalDealRow = ReturnType<typeof toInternalRow>
export type AdminDealRow = PublicDealRow & { internal: InternalDealRow | null }

/** Fila guardada → formulario de edición. */
export function toForm(row: AdminDealRow): RadarDealInput {
  const s = (v: string | number | null | undefined) => (v === null || v === undefined ? '' : String(v))
  const i = row.internal
  return {
    startupName: row.startup_name,
    websiteUrl: s(row.website_url),
    countryName: row.country_name,
    flagEmoji: row.flag_emoji,
    sector: s(row.sector),
    stage: row.stage,
    amountUsd: s(row.amount_usd),
    amountUndisclosed: row.amount_label === UNDISCLOSED,
    amountLabel: row.amount_label === UNDISCLOSED ? '' : row.amount_label,
    announcedOn: s(row.announced_on),
    description: s(row.description),
    leadInvestor: s(row.lead_investor),
    coInvestors: (row.co_investors ?? []).join('; '),
    postValuationUsd: s(row.post_valuation_usd),
    stakeSoldPct: s(row.stake_sold_pct),
    foundersStakePct: s(row.founders_stake_pct),
    useOfFunds: s(row.use_of_funds),
    sourceTitle: s(row.source_title),
    sourceOutlet: s(row.source_outlet),
    sourceUrl: s(row.source_url),
    sourceDate: s(row.source_date),
    source2Title: s(i?.source2_title),
    source2Outlet: s(i?.source2_outlet),
    source2Url: s(i?.source2_url),
    source2Date: s(i?.source2_date),
    columnUrl: s(row.column_url),
    tags: (i?.tags ?? []).join(', '),
    notes: s(i?.notes),
    consultedOn: s(i?.consulted_on),
    logoUrl: s(row.logo_url),
    sortOrder: row.sort_order,
    isActive: row.is_active,
  }
}
