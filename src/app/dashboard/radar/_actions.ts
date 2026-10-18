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
}

interface ActionResult {
  error?: string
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

export async function createRadarDeal(input: RadarDealInput): Promise<ActionResult> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('sala_radar_deals').insert({
    country_name: input.countryName.slice(0, 60),
    flag_emoji: input.flagEmoji.slice(0, 8),
    amount_label: input.amountLabel.slice(0, 20),
    startup_name: input.startupName.slice(0, 80),
    stage: input.stage.slice(0, 40),
    sort_order: input.sortOrder,
    is_active: input.isActive,
  })

  if (error) return { error: 'Error al guardar la ronda.' }
  revalidatePath('/dashboard/radar')
  revalidatePath('/')
  return {}
}

export async function updateRadarDeal(id: string, input: RadarDealInput): Promise<ActionResult> {
  const { supabase, ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('sala_radar_deals')
    .update({
      country_name: input.countryName.slice(0, 60),
      flag_emoji: input.flagEmoji.slice(0, 8),
      amount_label: input.amountLabel.slice(0, 20),
      startup_name: input.startupName.slice(0, 80),
      stage: input.stage.slice(0, 40),
      sort_order: input.sortOrder,
      is_active: input.isActive,
    })
    .eq('id', id)

  if (error) return { error: 'Error al actualizar la ronda.' }
  revalidatePath('/dashboard/radar')
  revalidatePath('/')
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
  return {}
}
