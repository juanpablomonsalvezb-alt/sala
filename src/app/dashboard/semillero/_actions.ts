'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { LOOKING_FOR_OPTIONS, MANUAL_BADGES, SEMILLERO_STAGES, type Founder, type Metric } from '@/lib/semillero-shared'

export interface SemilleroInput {
  name: string
  tagline: string
  countryName: string
  flagEmoji: string
  stage: string
  sector: string
  founderName: string
  milestone: string
  websiteUrl: string
  linkedinUrl: string
  logoUrl: string
  sortOrder: number
  isActive: boolean
  slug: string
  problem: string
  solution: string
  founders: Founder[]
  lookingFor: string[]
  metrics: Metric[]
  coverUrl: string
  badges: string[]
  isFeatured: boolean
}

interface ActionResult {
  error?: string
}

// Revalida is_official en el servidor en cada escritura (RLS también lo exige).
async function requireOfficial() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, ok: false as const }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: creator } = await (supabase as any)
    .from('sala_creators')
    .select('is_official')
    .eq('user_id', user.id)
    .maybeSingle()
  return { supabase, ok: !!creator?.is_official }
}

function isHttpUrl(v: string): boolean {
  try {
    const u = new URL(v)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

function validate(i: SemilleroInput): string | null {
  if (!i.name.trim()) return 'El nombre es obligatorio.'
  if (!i.tagline.trim()) return 'Escribe una frase de qué hace el proyecto.'
  if (!i.countryName.trim()) return 'El país es obligatorio.'
  if (!SEMILLERO_STAGES.some((s) => s.value === i.stage)) return 'Elige una etapa.'
  if (i.websiteUrl.trim() && !isHttpUrl(i.websiteUrl.trim())) return 'El sitio web no es un link válido.'
  if (i.linkedinUrl.trim() && !isHttpUrl(i.linkedinUrl.trim())) return 'El LinkedIn no es un link válido.'
  return null
}

const slugify = (v: string) =>
  v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)

function toRow(i: SemilleroInput) {
  const url = (v?: string) => (v && isHttpUrl(v.trim()) ? v.trim().slice(0, 500) : undefined)
  return {
    name: i.name.trim().slice(0, 80),
    tagline: i.tagline.trim().slice(0, 200),
    country_name: i.countryName.trim().slice(0, 60),
    flag_emoji: i.flagEmoji.trim().slice(0, 8),
    stage: i.stage,
    sector: i.sector.trim().slice(0, 40) || null,
    founder_name: i.founderName.trim().slice(0, 80) || null,
    milestone: i.milestone.trim().slice(0, 160) || null,
    website_url: i.websiteUrl.trim().slice(0, 300) || null,
    linkedin_url: i.linkedinUrl.trim().slice(0, 300) || null,
    logo_url: i.logoUrl.trim().slice(0, 500) || null,
    sort_order: i.sortOrder,
    is_active: i.isActive,
    problem: i.problem.trim().slice(0, 1200) || null,
    solution: i.solution.trim().slice(0, 1200) || null,
    founders: (i.founders ?? [])
      .filter((f) => f.name.trim())
      .slice(0, 6)
      .map((f) => ({
        name: f.name.trim().slice(0, 80),
        role: f.role?.trim().slice(0, 60) || undefined,
        photoUrl: url(f.photoUrl),
        linkedinUrl: url(f.linkedinUrl),
      })),
    looking_for: (i.lookingFor ?? []).filter((v) => LOOKING_FOR_OPTIONS.some((o) => o.value === v)),
    metrics: (i.metrics ?? [])
      .filter((m) => m.label.trim() && m.value.trim())
      .slice(0, 6)
      .map((m) => ({ label: m.label.trim().slice(0, 40), value: m.value.trim().slice(0, 24) })),
    cover_url: i.coverUrl.trim().slice(0, 500) || null,
    badges: (i.badges ?? []).filter((v) => MANUAL_BADGES.some((b) => b.value === v)),
    is_featured: i.isFeatured,
    updated_at: new Date().toISOString(),
  }
}

// Un solo ejemplar destacado a la vez.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function clearOtherFeatured(supabase: any, keepId: string) {
  await supabase.from('sala_semillero').update({ is_featured: false }).neq('id', keepId).eq('is_featured', true)
}

// Slug único: el escrito a mano o el del nombre, con sufijo si ya existe.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function uniqueSlug(supabase: any, wanted: string, name: string, selfId?: string): Promise<string> {
  const base = slugify(wanted) || slugify(name) || 'proyecto'
  for (let n = 1; n < 20; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`
    let q = supabase.from('sala_semillero').select('id').eq('slug', candidate)
    if (selfId) q = q.neq('id', selfId)
    const { data } = await q.maybeSingle()
    if (!data) return candidate
  }
  return `${base}-${Date.now().toString(36)}`
}

function revalidateAll() {
  revalidatePath('/dashboard/semillero')
  revalidatePath('/radar/semillero', 'layout')
  revalidatePath('/')
}

export async function createSemilleroProject(input: SemilleroInput): Promise<ActionResult & { id?: string }> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }
  const invalid = validate(input)
  if (invalid) return { error: invalid }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const slug = await uniqueSlug(db, input.slug, input.name)
  const { data, error } = await db.from('sala_semillero').insert({ ...toRow(input), slug }).select('id').single()
  if (error || !data) {
    console.error('[semillero] create failed:', error)
    return { error: 'Error al guardar el proyecto.' }
  }
  if (input.isFeatured) await clearOtherFeatured(db, data.id)
  revalidateAll()
  return { id: data.id }
}

export async function updateSemilleroProject(id: string, input: SemilleroInput): Promise<ActionResult> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }
  const invalid = validate(input)
  if (invalid) return { error: invalid }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const slug = await uniqueSlug(db, input.slug, input.name, id)
  const { error } = await db.from('sala_semillero').update({ ...toRow(input), slug }).eq('id', id)
  if (error) return { error: 'Error al actualizar el proyecto.' }
  if (input.isFeatured) await clearOtherFeatured(db, id)
  revalidateAll()
  return {}
}

export async function deleteSemilleroProject(id: string): Promise<ActionResult> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('sala_semillero').delete().eq('id', id)
  if (error) return { error: 'Error al eliminar el proyecto.' }
  revalidateAll()
  return {}
}
