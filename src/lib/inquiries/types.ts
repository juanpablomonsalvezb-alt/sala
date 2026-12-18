export const INQUIRY_SERVICES = {
  'white-label': 'Contenido white-label para instituciones',
  'radar-mensual': 'Informe Radar LATAM — consulta general',
  workshops: 'Workshops de ecosistema tech e IA',
  'radar-informe-individual': 'Informe Radar mensual — Individual (USD 95/mes)',
  'radar-informe-equipo': 'Informe Radar mensual — Institucional (USD 250/mes)',
} as const

export type InquiryService = keyof typeof INQUIRY_SERVICES

export type InquiryResult = { ok?: boolean; error?: string }
