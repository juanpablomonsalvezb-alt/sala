export const INQUIRY_SERVICES = {
  'white-label': 'Contenido white-label para instituciones',
  'radar-trimestral': 'Reporte Radar LATAM por suscripción trimestral',
  workshops: 'Workshops de ecosistema tech e IA',
  'report-individual': 'Estado del Venture en LATAM Q4 2026 — Individual (USD 500)',
  'report-institucional': 'Estado del Venture en LATAM Q4 2026 — Institucional (USD 1.500)',
} as const

export type InquiryService = keyof typeof INQUIRY_SERVICES

export type InquiryResult = { ok?: boolean; error?: string }
