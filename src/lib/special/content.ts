// Contenido estructurado y versionado de un "Especial Nebbuler".
// La plantilla decide cómo se ve; aquí solo viven los datos de cada publicación.

export const TEMPLATES = [{ value: 'interactive-report', label: 'Reportaje interactivo' }] as const

export type ImageRef = { assetId: string; alt: string }
export type Comparison = {
  before: ImageRef
  after: ImageRef
  beforeLabel: string
  afterLabel: string
  initial: number
  ratio: string // "ancho/alto"
  caption: string
  captionRight: string
}
type Head = { kicker: string; heading: string }

export type BlockData = {
  hero: Comparison & { kicker: string; intro: string; attribution: string; ctaText: string; ctaTarget: string; theme: 'dark' | 'light' }
  text: Head & { body: string; dropCap: boolean; highlight: boolean }
  quote: { kind: 'cita' | 'reflexion' | 'destacada'; text: string; name: string; role: string; attribution: string }
  stats: { variant: 'lineas' | 'panel'; kicker: string; note: string; items: { value: string; unit: string; description: string; source: string; date: string }[] }
  comparison: Comparison & Head & { layout: 'solo' | 'texto'; body: string; ctaText: string; ctaTarget: string }
  gallery: Head & {
    theme: 'dark' | 'light'
    body: string
    credit: string
    items: { label: string; image: ImageRef; caption: string }[]
  }
  table: { heading: string; columns: string; rows: string; source: string; date: string }
  timeline: { variant: 'lineas' | 'panel'; kicker: string; heading: string; items: { date: string; title: string; description: string; source: string; status: 'realizado' | 'proyectado' }[] }
  chart: Head & { unit: string; max: number; note: string; items: { label: string; value: number; highlight: boolean }[] }
  /** Nota interna: se ve en el borrador y en la vista previa, nunca en público, y bloquea la publicación. */
  note: { heading: string; body: string }
}
export type BlockType = keyof BlockData
export type Block = { [K in BlockType]: { id: string; type: K; data: BlockData[K] } }[BlockType]

// Imagen del especial en la franja de la portada del sitio.
export type FranjaSettings = {
  modo: 'comparacion' | 'imagen' // comparación de la cabecera editorial, o una sola imagen
  image: ImageRef
  foco: number // encuadre vertical, 0 (arriba) a 100 (abajo)
}

export type SpecialContent = {
  version: 1
  template: 'interactive-report'
  settings: { navText: string; closing: string; franja: FranjaSettings }
  blocks: Block[]
}

export const BLOCK_LABELS: Record<BlockType, string> = {
  hero: 'Cabecera editorial',
  text: 'Texto',
  quote: 'Cita',
  stats: 'Cifras',
  comparison: 'Comparador de imágenes',
  gallery: 'Galería',
  table: 'Tabla',
  timeline: 'Trayectoria',
  chart: 'Gráfico de barras',
  note: 'Pendiente editorial (no se publica)',
}

const img = (): ImageRef => ({ assetId: '', alt: '' })
const comparison = (): Comparison => ({
  before: img(), after: img(), beforeLabel: 'Referencia', afterLabel: '', initial: 53, ratio: '896/1200', caption: '', captionRight: '',
})

export const EMPTY_BLOCK: { [K in BlockType]: () => BlockData[K] } = {
  hero: () => ({ ...comparison(), kicker: 'Especial Nebbuler', intro: '', attribution: '', ctaText: 'Empezar a leer', ctaTarget: '', theme: 'dark' }),
  text: () => ({ kicker: '', heading: '', body: '', dropCap: false, highlight: false }),
  quote: () => ({ kind: 'cita', text: '', name: '', role: '', attribution: '' }),
  stats: () => ({ variant: 'lineas', kicker: '', note: '', items: [] }),
  comparison: () => ({ ...comparison(), kicker: '', heading: '', layout: 'solo', body: '', ctaText: '', ctaTarget: '' }),
  gallery: () => ({ kicker: '', heading: '', theme: 'dark', body: '', credit: '', items: [] }),
  table: () => ({ heading: '', columns: '', rows: '', source: '', date: '' }),
  timeline: () => ({ variant: 'lineas', kicker: '', heading: '', items: [] }),
  chart: () => ({ kicker: '', heading: '', unit: '%', max: 100, note: '', items: [] }),
  note: () => ({ heading: '[CONFIRMAR] · ', body: '' }),
}

export const emptyContent = (): SpecialContent => ({
  version: 1,
  template: 'interactive-report',
  settings: { navText: 'Startups que seguimos de cerca', closing: '', franja: { modo: 'comparacion', image: img(), foco: 62 } },
  blocks: [],
})

// Copia solo las claves conocidas y con el tipo esperado: nada extra llega a la base.
function shape<T>(model: T, raw: unknown, path: string): T {
  if (typeof model === 'string') return (typeof raw === 'string' ? raw.slice(0, 20_000) : model) as T
  if (typeof model === 'number') return (typeof raw === 'number' && Number.isFinite(raw) ? raw : model) as T
  if (typeof model === 'boolean') return (typeof raw === 'boolean' ? raw : model) as T
  const o = (raw ?? {}) as Record<string, unknown>
  return Object.fromEntries(
    Object.entries(model as Record<string, unknown>).map(([k, v]) => [k, shape(v, o[k], `${path}.${k}`)]),
  ) as T
}

const LIST_ITEMS = {
  stats: { value: '', unit: '', description: '', source: '', date: '' },
  gallery: { label: '', image: img(), caption: '' },
  timeline: { date: '', title: '', description: '', source: '', status: 'realizado' },
  chart: { label: '', value: 0, highlight: false },
}
const ENUMS: Record<string, readonly string[]> = {
  theme: ['dark', 'light'], layout: ['solo', 'texto'], kind: ['cita', 'reflexion', 'destacada'], variant: ['lineas', 'panel'], status: ['realizado', 'proyectado'],
}

function fixEnums(o: Record<string, unknown>) {
  for (const [k, allowed] of Object.entries(ENUMS)) if (k in o && !allowed.includes(o[k] as string)) o[k] = allowed[0]
}

/** Valida y normaliza lo que llega del editor o de la base. null = no es un especial válido. */
export function parseContent(raw: unknown): SpecialContent | null {
  const c = raw as { version?: unknown; template?: unknown; settings?: unknown; blocks?: unknown } | null
  if (!c || c.version !== 1 || c.template !== 'interactive-report' || !Array.isArray(c.blocks) || c.blocks.length > 60) return null
  const ids = new Set<string>()
  const blocks: Block[] = []
  for (const b of c.blocks as { id?: unknown; type?: unknown; data?: Record<string, unknown> }[]) {
    if (typeof b?.id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(b.id) || ids.has(b.id)) return null
    if (typeof b.type !== 'string' || !Object.hasOwn(EMPTY_BLOCK, b.type)) return null
    ids.add(b.id)
    const type = b.type as BlockType
    const data = shape(EMPTY_BLOCK[type](), b.data, type) as Record<string, unknown>
    if (type in LIST_ITEMS) {
      const items = Array.isArray(b.data?.items) ? (b.data!.items as unknown[]).slice(0, 30) : []
      data.items = items.map((it) => {
        const item = shape(LIST_ITEMS[type as keyof typeof LIST_ITEMS], it, type) as Record<string, unknown>
        fixEnums(item)
        return item
      })
    }
    fixEnums(data)
    if (typeof data.ratio === 'string' && !/^\d{1,5}\/\d{1,5}$/.test(data.ratio)) data.ratio = '896/1200'
    if (typeof data.max === 'number' && data.max <= 0) data.max = 100
    if (typeof data.initial === 'number') data.initial = Math.min(100, Math.max(0, Math.round(data.initial)))
    if (typeof data.ctaTarget === 'string' && !/^[a-z0-9-]{0,40}$/.test(data.ctaTarget)) data.ctaTarget = ''
    blocks.push({ id: b.id, type, data } as unknown as Block)
  }
  const settings = shape(emptyContent().settings, c.settings, 'settings')
  if (settings.franja.modo !== 'imagen') settings.franja.modo = 'comparacion'
  settings.franja.foco = Math.min(100, Math.max(0, Math.round(settings.franja.foco)))
  return { version: 1, template: 'interactive-report', settings, blocks }
}

export type BlockImage = { ref: ImageRef; where: string }

export function contentImages(c: SpecialContent): BlockImage[] {
  return c.blocks.flatMap((b, i) => {
    const where = `${BLOCK_LABELS[b.type]} (bloque ${i + 1})`
    if (b.type === 'hero' || b.type === 'comparison') return [{ ref: b.data.before, where }, { ref: b.data.after, where }]
    if (b.type === 'gallery') return b.data.items.map((it) => ({ ref: it.image, where }))
    return []
  })
}

/** Texto del especial como HTML simple: alimenta extracto, búsqueda, RSS y tiempo de lectura. */
export function contentToHtml(c: SpecialContent): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const p = (...s: string[]) => s.filter((x) => x.trim()).map((x) => `<p>${esc(x)}</p>`).join('')
  const h = (s: string) => (s.trim() ? `<h2>${esc(s)}</h2>` : '')
  return c.blocks
    .map((b) => {
      switch (b.type) {
        case 'hero': return p(b.data.intro, b.data.attribution)
        case 'text': return h(b.data.heading) + b.data.body
        case 'quote': return p(b.data.text, b.data.name)
        case 'stats': return p(...b.data.items.map((i) => `${i.value} ${i.unit} ${i.description}`), b.data.note)
        case 'comparison': return h(b.data.heading) + b.data.body
        case 'gallery': return h(b.data.heading) + p(b.data.body)
        case 'table': return h(b.data.heading) + p(b.data.columns, ...b.data.rows.split('\n'))
        case 'timeline': return h(b.data.heading) + p(...b.data.items.map((i) => `${i.date} ${i.title} ${i.description}`))
        case 'chart': return h(b.data.heading) + p(...b.data.items.map((i) => `${i.label}: ${i.value} ${b.data.unit}`), b.data.note)
        case 'note': return ''
      }
    })
    .join('\n')
}

const PENDING = /\[\s*confirmar\b/i

/** Marcas [CONFIRMAR] en cualquier texto de un valor, por anidado que esté. */
export function hasPending(value: unknown): boolean {
  if (typeof value === 'string') return PENDING.test(value.replace(/<[^>]+>/g, ''))
  return !!value && typeof value === 'object' && Object.values(value).some(hasPending)
}

/** La portada puede ser una imagen privada del especial: así respeta el mismo permiso que las demás. */
export const coverAssetId = (url: string | null | undefined): string | null =>
  /^\/especiales\/media\/([0-9a-f-]{36})$/.exec(url?.trim() ?? '')?.[1] ?? null

export type AssetInfo = { id: string; credit: string; permission: 'pendiente' | 'autorizada' | 'restringida' }

/** Requisitos propios del especial para publicar (se suman a los de cualquier columna). */
export function specialIssues(c: SpecialContent | null, assets: AssetInfo[], extra: { coverUrl?: string | null; fields?: unknown } = {}): string[] {
  if (!c || !c.blocks.length) return ['El especial no tiene bloques.']
  const out: string[] = []
  if (c.blocks[0].type !== 'hero' || c.blocks.filter((b) => b.type === 'hero').length !== 1) {
    out.push('El especial necesita una sola cabecera editorial y debe ser el primer bloque.')
  }
  const byId = new Map(assets.map((a) => [a.id, a]))
  const seen = new Set<string>()
  for (const { ref, where } of contentImages(c)) {
    const a = byId.get(ref.assetId)
    if (!a) out.push(`Falta una imagen en: ${where}.`)
    if (!ref.alt.trim()) out.push(`Falta el texto alternativo de una imagen en: ${where}.`)
    if (!a || seen.has(a.id)) continue
    seen.add(a.id)
    if (!a.credit.trim()) out.push(`Falta el crédito de una imagen en: ${where}.`)
    if (a.permission !== 'autorizada') out.push(`Falta confirmar el permiso de una imagen en: ${where}.`)
  }
  const coverId = coverAssetId(extra.coverUrl)
  if (coverId) {
    const a = byId.get(coverId)
    if (!a) out.push('La portada apunta a una imagen que no existe.')
    else {
      if (!a.credit.trim()) out.push('Falta el crédito de la portada.')
      if (a.permission !== 'autorizada') out.push('Falta confirmar el permiso de la portada.')
    }
  }
  if (hasPending(extra.fields)) out.push('Queda un texto [CONFIRMAR] en los datos de la columna.')
  if (hasPending(c.settings)) out.push('Queda un texto [CONFIRMAR] en el cierre o la navegación del especial.')
  c.blocks.forEach((b, i) => {
    const n = `bloque ${i + 1}`
    if (b.type === 'note') out.push(`Hay un pendiente editorial sin resolver en el ${n}: resuélvelo y elimina el bloque.`)
    else if (hasPending(b.data)) out.push(`Queda un texto [CONFIRMAR] en el ${n}.`)
    if (b.type === 'chart' && (b.data.items.length < 2 || b.data.items.some((x) => !x.label.trim() || x.value < 0 || x.value > b.data.max))) out.push(`El gráfico del ${n} necesita al menos dos datos con nombre y dentro de la escala.`)
    if (b.type === 'chart' && !b.data.note.trim()) out.push(`El gráfico del ${n} necesita una nota con su fuente.`)
    if (b.type === 'text' && !b.data.body.trim()) out.push(`El texto del ${n} está vacío.`)
    if (b.type === 'quote' && !b.data.text.trim()) out.push(`La cita del ${n} está vacía.`)
    if (b.type === 'quote' && b.data.kind !== 'reflexion' && !b.data.name.trim()) out.push(`La cita del ${n} no dice de quién es.`)
    if (b.type === 'gallery' && !b.data.items.length) out.push(`La galería del ${n} no tiene imágenes.`)
    if (b.type === 'stats' && b.data.items.some((s) => !s.value.trim() || !s.source.trim())) out.push(`Cada cifra del ${n} necesita valor y fuente.`)
    if (b.type === 'table' && (!b.data.columns.trim() || !b.data.source.trim())) out.push(`La tabla del ${n} necesita encabezados y fuente.`)
  })
  return [...new Set(out)]
}

/** Imágenes de la franja: dos (referencia y resultado) o una sola. */
export function franjaImages(c: SpecialContent): ImageRef[] {
  if (c.settings.franja.modo === 'imagen') return [c.settings.franja.image]
  const hero = c.blocks.find((b) => b.type === 'hero')
  return hero ? [hero.data.before, hero.data.after] : []
}

/** Qué falta para poder mostrar el especial en la franja de portada. */
export function franjaIssues(c: SpecialContent | null, assets: AssetInfo[]): string[] {
  const refs = c ? franjaImages(c) : []
  if (!refs.length) return ['Falta la cabecera editorial con su comparación, o elegir una sola imagen para la franja.']
  const out: string[] = []
  for (const ref of refs) {
    const a = assets.find((x) => x.id === ref.assetId)
    if (!a) { out.push('Falta una imagen para la franja.'); continue }
    if (!a.credit.trim()) out.push('Falta el crédito de una imagen de la franja.')
    if (a.permission !== 'autorizada') out.push('Falta confirmar el permiso de una imagen de la franja.')
  }
  return [...new Set(out)]
}
