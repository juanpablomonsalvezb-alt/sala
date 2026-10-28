'use server'

import { createClient } from '@/lib/supabase/server'
import { COMPANY_COLUMNS, toMentionCompany, type CompanyKind, type MentionCompany } from '@/lib/mentions'

interface CreateCompanyInput {
  name: string
  kind: CompanyKind
  logoUrl: string
  websiteUrl: string
}

interface CompanyResult {
  error?: string
  company?: MentionCompany
}

// Solo Nebbuler Oficial crea empresas (mismo criterio que /dashboard/radar).
export async function createCompany(input: CreateCompanyInput): Promise<CompanyResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autorizado.' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const { data: creator } = await db
    .from('sala_creators')
    .select('is_official')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!creator?.is_official) return { error: 'No autorizado.' }

  const name = input.name.trim().slice(0, 80)
  if (!name) return { error: 'El nombre es obligatorio.' }
  const kind: CompanyKind =
    input.kind === 'fondo_vc' ? 'fondo_vc' :
    input.kind === 'corporacion' ? 'corporacion' :
    input.kind === 'banco' ? 'banco' : 'startup'

  // Si la startup ya tiene ficha en /radar, la enlazamos automáticamente.
  let radarDealId: string | null = null
  if (kind === 'startup') {
    const pattern = name.replace(/[\\%_]/g, (c) => `\\${c}`)
    const { data: deal } = await db
      .from('sala_radar_deals')
      .select('id')
      .ilike('startup_name', pattern)
      .eq('is_active', true)
      .limit(1)
      .maybeSingle()
    radarDealId = deal?.id ?? null
  }

  const { data, error } = await db
    .from('sala_companies')
    .insert({
      name,
      kind,
      logo_url: input.logoUrl.trim().slice(0, 500) || null,
      website_url: input.websiteUrl.trim().slice(0, 300) || null,
      radar_deal_id: radarDealId,
    })
    .select(COMPANY_COLUMNS)
    .single()

  if (error) {
    console.error('Error creating company:', error)
    // 23505 = unique_violation: ya existe ese nombre para ese tipo
    if (error.code === '23505') {
      return { error: 'Ya existe una empresa con ese nombre y tipo. Búscala en la lista.' }
    }
    return { error: 'No se pudo crear la empresa.' }
  }

  return { company: toMentionCompany(data) }
}
