'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export interface RadarDealInput {
  countryName: string
  flagEmoji: string
  amountLabel: string
  startupName: string
  stage: string
  sortOrder: number
  isActive: boolean
  sector: string
  description: string
  websiteUrl: string
  logoUrl: string
  announcedOn: string // YYYY-MM-DD
}

interface ActionResult {
  error?: string
  id?: string
}

// Revalida is_official en el servidor en cada escritura — nunca confiar en
// que el cliente no manipuló la request. Mismo patrón que
// dashboard/nueva-publicacion/_actions.ts.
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

function toRow(input: RadarDealInput) {
  return {
    country_name: input.countryName.slice(0, 60),
    flag_emoji: input.flagEmoji.slice(0, 8),
    amount_label: input.amountLabel.slice(0, 20),
    startup_name: input.startupName.slice(0, 80),
    stage: input.stage.slice(0, 40),
    sort_order: input.sortOrder,
    is_active: input.isActive,
    sector: input.sector.trim().slice(0, 40) || null,
    description: input.description.trim().slice(0, 280) || null,
    website_url: input.websiteUrl.trim().slice(0, 300) || null,
    logo_url: input.logoUrl.trim().slice(0, 500) || null,
    announced_on: input.announcedOn,
  }
}

// Enlaza las empresas (tipo startup) con el mismo nombre a esta ficha del radar,
// para que sus chips en los posts lleven a /radar. No pisa un enlace existente.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function linkMentionCompanies(db: any, dealId: string, startupName: string) {
  const name = startupName.trim()
  if (!name) return
  const pattern = name.replace(/[\\%_]/g, (c) => `\\${c}`)
  const { error } = await db
    .from('sala_companies')
    .update({ radar_deal_id: dealId })
    .eq('kind', 'startup')
    .ilike('name', pattern)
    .is('radar_deal_id', null)
  if (error) console.error('[radar] linking mention companies failed:', error)
}

function validDate(v: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))
}

export async function createRadarDeal(input: RadarDealInput): Promise<ActionResult> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }
  if (!validDate(input.announcedOn)) return { error: 'La fecha en que se hizo pública la ronda es obligatoria.' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('sala_radar_deals')
    .insert(toRow(input))
    .select('id')
    .single()

  if (error || !data) return { error: 'Error al guardar la ronda.' }
  await linkMentionCompanies(supabase, data.id, input.startupName)
  revalidatePath('/dashboard/radar')
  revalidatePath('/')
  revalidatePath('/radar')
  return { id: data.id }
}

export async function updateRadarDeal(id: string, input: RadarDealInput): Promise<ActionResult> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }
  if (!validDate(input.announcedOn)) return { error: 'La fecha en que se hizo pública la ronda es obligatoria.' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('sala_radar_deals')
    .update(toRow(input))
    .eq('id', id)

  if (error) return { error: 'Error al actualizar la ronda.' }
  await linkMentionCompanies(supabase, id, input.startupName)
  revalidatePath('/dashboard/radar')
  revalidatePath('/')
  revalidatePath('/radar')
  return {}
}

export async function deleteRadarDeal(id: string): Promise<ActionResult> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('sala_radar_deals').delete().eq('id', id)

  if (error) return { error: 'Error al eliminar la ronda.' }
  revalidatePath('/dashboard/radar')
  revalidatePath('/')
  revalidatePath('/radar')
  return {}
}

// Reemplaza la selección de portada: ids en el orden en que deben verse.
export async function setHomeDeals(ids: string[]): Promise<ActionResult> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }
  if (ids.length > 4 || new Set(ids).size !== ids.length) return { error: 'Selección no válida.' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const table = () => (supabase as any).from('sala_radar_deals')
  const failed = { error: 'Error al guardar la portada. Recarga la página y vuelve a intentarlo.' }

  const { error: clearError } = await table().update({ home_position: null }).not('home_position', 'is', null)
  if (clearError) return failed
  for (const [i, id] of ids.entries()) {
    const { error } = await table().update({ home_position: i + 1 }).eq('id', id)
    if (error) return failed
  }

  revalidatePath('/dashboard/radar')
  revalidatePath('/')
  return {}
}
