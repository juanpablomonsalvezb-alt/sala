export type CompanyKind = 'startup' | 'fondo_vc' | 'corporacion' | 'banco'

export type MentionCompany = {
  id: string
  name: string
  kind: CompanyKind
  logoUrl: string | null
  websiteUrl: string | null
  radarDealId: string | null
}

export const COMPANY_COLUMNS = 'id, name, kind, logo_url, website_url, radar_deal_id'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toMentionCompany(row: any): MentionCompany {
  return {
    id: row.id,
    name: row.name,
    kind:
      row.kind === 'fondo_vc' ? 'fondo_vc' :
      row.kind === 'corporacion' ? 'corporacion' :
      row.kind === 'banco' ? 'banco' : 'startup',
    logoUrl: row.logo_url ?? null,
    websiteUrl: row.website_url ?? null,
    radarDealId: row.radar_deal_id ?? null,
  }
}
