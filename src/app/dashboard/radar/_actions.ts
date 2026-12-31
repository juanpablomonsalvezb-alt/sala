'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import {
  dealError, toInternalRow, toPublicRow,
  type AdminDealRow, type PublicDealRow, type RadarDealInput,
} from '@/lib/radar-shared'

interface ActionResult {
  error?: string
  /** Se guardó la ronda, pero algo quedó pendiente. */
  warning?: string
  deal?: AdminDealRow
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

// Los campos internos van a su propia tabla, que solo la cuenta oficial puede leer.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function saveInternal(db: any, row: PublicDealRow, input: RadarDealInput): Promise<ActionResult> {
  const internal = toInternalRow(row.id, input)
  const { error } = await db.from('sala_radar_deals_internal').upsert(internal, { onConflict: 'deal_id' })
  revalidatePath('/dashboard/radar')
  revalidatePath('/')
  revalidatePath('/radar')
  if (error) {
    console.error('[radar] saving internal fields failed:', error)
    return {
      deal: { ...row, internal: null },
      warning: 'La ronda se guardó, pero las etiquetas, notas y fuente secundaria no. Edítala y vuelve a guardar.',
    }
  }
  return { deal: { ...row, internal } }
}

export async function createRadarDeal(input: RadarDealInput): Promise<ActionResult> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }
  const invalid = dealError(input, true)
  if (invalid) return { error: invalid }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const row = toPublicRow(input)
  const { data, error } = await db.from('sala_radar_deals').insert(row).select('id').single()

  if (error || !data) return { error: 'Error al guardar la ronda.' }
  await linkMentionCompanies(db, data.id, row.startup_name)
  return saveInternal(db, { ...row, id: data.id, home_position: null }, input)
}

export async function updateRadarDeal(id: string, input: RadarDealInput): Promise<ActionResult> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }
  const invalid = dealError(input, false)
  if (invalid) return { error: invalid }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const row = toPublicRow(input)
  const { data, error } = await db.from('sala_radar_deals').update(row).eq('id', id).select('home_position').single()

  if (error || !data) return { error: 'Error al actualizar la ronda.' }
  await linkMentionCompanies(db, id, row.startup_name)
  return saveInternal(db, { ...row, id, home_position: data.home_position }, input)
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
