import { createClient } from '@/lib/supabase/server'

import type { SemilleroProject } from './semillero-shared'
export * from './semillero-shared'

export const SEMILLERO_COLUMNS =
  'id, name, tagline, country_name, flag_emoji, stage, sector, founder_name, milestone, website_url, linkedin_url, logo_url'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toProject(row: any): SemilleroProject {
  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline,
    countryName: row.country_name,
    flagEmoji: row.flag_emoji ?? '',
    stage: row.stage,
    sector: row.sector ?? null,
    founderName: row.founder_name ?? null,
    milestone: row.milestone ?? null,
    websiteUrl: row.website_url ?? null,
    linkedinUrl: row.linkedin_url ?? null,
    logoUrl: row.logo_url ?? null,
  }
}

// Proyectos activos del Semillero. Si la tabla aún no existe o falla, devuelve []
// para que ni /radar ni la portada se rompan.
export async function getSemilleroProjects(limit?: number): Promise<SemilleroProject[]> {
  try {
    const supabase = await createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q = (supabase as any)
      .from('sala_semillero')
      .select(SEMILLERO_COLUMNS)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
    if (limit) q = q.limit(limit)
    const { data, error } = await q
    if (error) {
      console.error('[semillero] fetch failed:', error)
      return []
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return ((data ?? []) as any[]).map(toProject)
  } catch (err) {
    console.error('[semillero] unexpected error:', err)
    return []
  }
}
