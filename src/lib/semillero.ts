import { createServiceClient } from '@/lib/supabase/server'
import {
  SEMILLERO_STAGES,
  type Founder,
  type Metric,
  type ProfileMilestone,
  type SemilleroProject,
  type SemilleroStage,
} from './semillero-shared'
export * from './semillero-shared'

const LEGACY_COLUMNS =
  'id, name, tagline, country_name, flag_emoji, stage, sector, founder_name, milestone, website_url, linkedin_url, logo_url, created_at'
export const SEMILLERO_COLUMNS =
  `${LEGACY_COLUMNS}, slug, problem, solution, founders, looking_for, metrics, cover_url, badges, is_featured, startup_id, updated_at`

const DAY = 86_400_000
const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = () => createServiceClient() as any

function isStage(v: unknown): v is SemilleroStage {
  return SEMILLERO_STAGES.some((s) => s.value === v)
}

function cleanFounders(v: unknown): Founder[] {
  if (!Array.isArray(v)) return []
  return v
    .filter((f) => f && typeof f.name === 'string' && f.name.trim())
    .map((f) => ({
      name: String(f.name).trim(),
      role: f.role ? String(f.role) : undefined,
      photoUrl: f.photoUrl ? String(f.photoUrl) : undefined,
      linkedinUrl: f.linkedinUrl ? String(f.linkedinUrl) : undefined,
    }))
}

function cleanMetrics(v: unknown): Metric[] {
  if (!Array.isArray(v)) return []
  return v
    .filter((m) => m && String(m.label ?? '').trim() && String(m.value ?? '').trim())
    .map((m) => ({ label: String(m.label).trim(), value: String(m.value).trim() }))
}

// Filas activas. Si la migración de perfiles aún no se aplicó (42703) se
// reintenta con las columnas de antes en vez de vaciar el Semillero.
async function fetchRows(): Promise<Row[]> {
  const run = (cols: string) => {
    const q = db().from('sala_semillero').select(cols).eq('is_active', true)
    return q.order('sort_order', { ascending: true }).order('created_at', { ascending: false })
  }
  let { data, error } = await run(SEMILLERO_COLUMNS)
  if (error?.code === '42703') ({ data, error } = await run(LEGACY_COLUMNS))
  if (error) {
    console.error('[semillero] fetch failed:', error)
    return []
  }
  return (data ?? []) as Row[]
}

type Resolved = { projects: SemilleroProject[]; milestones: Map<string, ProfileMilestone[]> }

// Une cada fila con la ficha del portal (si está vinculada), los hitos
// aprobados y las insignias automáticas.
async function resolve(rows: Row[]): Promise<Resolved> {
  const client = db()
  const linked = rows.map((r) => r.startup_id as string | null).filter((x): x is string => !!x)

  const ficha = new Map<string, Row>()
  const milestones = new Map<string, ProfileMilestone[]>()
  if (linked.length) {
    const [{ data: fs }, { data: ms }] = await Promise.all([
      client
        .from('sala_founder_startups')
        .select('id, name, logo_url, country, sector, stage, website_url, pitch, founder_name, founder_role, showcase_consent')
        .in('id', linked),
      // Solo hitos que el equipo ya aprobó para publicar (columna o boletín).
      client
        .from('sala_founder_milestones')
        .select('id, startup_id, kind, title, body, created_at')
        .in('startup_id', linked)
        .in('status', ['columna', 'boletin'])
        .order('created_at', { ascending: false }),
    ])
    for (const f of (fs ?? []) as Row[]) ficha.set(f.id, f)
    for (const m of (ms ?? []) as Row[]) {
      const list = milestones.get(m.startup_id) ?? []
      list.push({ id: m.id, kind: m.kind, title: m.title, body: m.body, date: m.created_at })
      milestones.set(m.startup_id, list)
    }
  }

  // Columnas que mencionan a la startup (mismo nombre en sala_companies).
  const names = rows.map((r) => String(ficha.get(r.startup_id)?.name ?? r.name))
  const withColumn = new Set<string>()
  if (names.length) {
    const { data: companies } = await client.from('sala_companies').select('id, name').eq('kind', 'startup').in('name', names)
    const cs = (companies ?? []) as Row[]
    if (cs.length) {
      const { data: ments } = await client.from('sala_post_mentions').select('company_id, post_id').in('company_id', cs.map((c) => c.id))
      const ms = (ments ?? []) as Row[]
      if (ms.length) {
        const { data: posts } = await client.from('sala_posts').select('id').in('id', ms.map((m) => m.post_id)).not('published_at', 'is', null)
        const published = new Set(((posts ?? []) as Row[]).map((p) => p.id))
        for (const c of cs) {
          if (ms.some((m) => m.company_id === c.id && published.has(m.post_id))) withColumn.add(String(c.name).toLowerCase())
        }
      }
    }
  }

  const now = Date.now()
  const projects: SemilleroProject[] = []
  for (const r of rows) {
    const f: Row | undefined = r.startup_id ? ficha.get(r.startup_id) : undefined
    // Si la startup retiró su autorización en el portal, el perfil sale de la vista.
    if (f && f.showcase_consent === false) continue

    const name = String(f?.name ?? r.name)
    const ms = r.startup_id ? milestones.get(r.startup_id) ?? [] : []
    const founders = cleanFounders(r.founders)
    if (!founders.length && (f?.founder_name ?? r.founder_name)) {
      founders.push({ name: String(f?.founder_name ?? r.founder_name), role: f?.founder_role ?? undefined })
    }
    const manual: string[] = Array.isArray(r.badges) ? r.badges : []
    const auto: string[] = []
    if (withColumn.has(name.toLowerCase())) auto.push('columna')
    if (ms.length) auto.push('hito')

    const created = new Date(r.created_at).getTime()
    const updated = new Date(r.updated_at ?? r.created_at).getTime()
    const lastMs = ms[0] ? new Date(ms[0].date).getTime() : 0

    projects.push({
      id: r.id,
      slug: r.slug || slugify(name) || r.id,
      name,
      tagline: r.tagline,
      countryName: f?.country ?? r.country_name,
      flagEmoji: r.flag_emoji ?? '',
      stage: isStage(f?.stage) ? f!.stage : r.stage,
      sector: f?.sector ?? r.sector ?? null,
      founderName: f?.founder_name ?? r.founder_name ?? null,
      milestone: r.milestone ?? null,
      websiteUrl: f?.website_url ?? r.website_url ?? null,
      linkedinUrl: r.linkedin_url ?? null,
      logoUrl: f?.logo_url ?? r.logo_url ?? null,
      problem: f?.pitch ?? r.problem ?? null,
      solution: r.solution ?? null,
      founders,
      lookingFor: Array.isArray(r.looking_for) ? r.looking_for : [],
      metrics: cleanMetrics(r.metrics),
      coverUrl: r.cover_url ?? null,
      badges: [...manual, ...auto],
      isFeatured: !!r.is_featured,
      isNew: now - created < 14 * DAY,
      isUpdated: (updated - created > DAY && now - updated < 7 * DAY) || (lastMs > 0 && now - lastMs < 7 * DAY),
      createdAt: r.created_at,
      updatedAt: r.updated_at ?? r.created_at,
      startupId: r.startup_id ?? null,
      latestMilestone: ms[0] ? { title: ms[0].title, date: ms[0].date } : null,
    })
  }
  return { projects, milestones }
}

// Proyectos activos del Semillero. Si algo falla devuelve [] para que ni
// /radar ni la portada se rompan.
export async function getSemilleroProjects(limit?: number): Promise<SemilleroProject[]> {
  try {
    const rows = await fetchRows()
    const { projects } = await resolve(limit ? rows.slice(0, limit) : rows)
    return projects
  } catch (err) {
    console.error('[semillero] unexpected error:', err)
    return []
  }
}

// Conteo liviano para el hero: no resuelve founders/milestones por fila
// (eso es lo que hace getSemilleroProjects), solo cuenta.
export async function getSemilleroCount(): Promise<number> {
  try {
    const { count } = await db().from('sala_semillero').select('id', { count: 'exact', head: true }).eq('is_active', true)
    return count ?? 0
  } catch (err) {
    console.error('[semillero] getSemilleroCount unexpected error:', err)
    return 0
  }
}

export type RelatedPost = { id: string; title: string; excerpt: string | null; url: string; publishedAt: string }

export type SemilleroProfile = {
  project: SemilleroProject
  milestones: ProfileMilestone[]
  posts: RelatedPost[]
}

export async function getSemilleroProfile(slugOrId: string): Promise<SemilleroProfile | null> {
  try {
    const rows = await fetchRows()
    // Por slug guardado; las filas sin slug se resuelven por el calculado del nombre o por id.
    const row = rows.find((r) => r.slug === slugOrId || r.id === slugOrId || (!r.slug && slugify(r.name) === slugOrId))
    if (!row) return null

    const { projects, milestones } = await resolve([row])
    const project = projects[0]
    if (!project) return null

    const client = db()
    const posts: RelatedPost[] = []
    const { data: companies } = await client.from('sala_companies').select('id').eq('kind', 'startup').eq('name', project.name)
    const cids = ((companies ?? []) as Row[]).map((c) => c.id)
    if (cids.length) {
      const { data: ments } = await client.from('sala_post_mentions').select('post_id').in('company_id', cids)
      const pids = ((ments ?? []) as Row[]).map((m) => m.post_id)
      if (pids.length) {
        const { data: ps } = await client
          .from('sala_posts')
          .select('id, title, excerpt, slug, published_at, creator_id')
          .in('id', pids)
          .not('published_at', 'is', null)
          .order('published_at', { ascending: false })
          .limit(5)
        const list = (ps ?? []) as Row[]
        const { data: creators } = await client.from('sala_creators').select('id, slug').in('id', list.map((p) => p.creator_id))
        const slugs = new Map(((creators ?? []) as Row[]).map((c) => [c.id, c.slug]))
        for (const p of list) {
          const cs = slugs.get(p.creator_id)
          if (cs) posts.push({ id: p.id, title: p.title, excerpt: p.excerpt, url: `/${cs}/${p.slug}`, publishedAt: p.published_at })
        }
      }
    }

    return { project, milestones: project.startupId ? milestones.get(project.startupId) ?? [] : [], posts }
  } catch (err) {
    console.error('[semillero] profile failed:', err)
    return null
  }
}
