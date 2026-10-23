'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { SEMILLERO_STAGES } from '@/lib/semillero-shared'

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

function toRow(i: SemilleroInput) {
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
  }
}

function revalidateAll() {
  revalidatePath('/dashboard/semillero')
  revalidatePath('/radar/semillero')
  revalidatePath('/')
}

export async function createSemilleroProject(input: SemilleroInput): Promise<ActionResult & { id?: string }> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }
  const invalid = validate(input)
  if (invalid) return { error: invalid }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any).from('sala_semillero').insert(toRow(input)).select('id').single()
  if (error || !data) {
    console.error('[semillero] create failed:', error)
    return { error: 'Error al guardar el proyecto.' }
  }
  revalidateAll()
  return { id: data.id }
}

export async function updateSemilleroProject(id: string, input: SemilleroInput): Promise<ActionResult> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }
  const invalid = validate(input)
  if (invalid) return { error: invalid }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('sala_semillero').update(toRow(input)).eq('id', id)
  if (error) return { error: 'Error al actualizar el proyecto.' }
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
