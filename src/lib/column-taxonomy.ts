// Listas cerradas de clasificación de columnas. Los sectores son los mismos del
// Radar (src/app/dashboard/radar/_client.tsx). Los países y las etapas se
// definen acá porque el Radar los guarda como texto libre.
export const COLUMN_SECTORS = [
  'Fintech', 'AI', 'SaaS', 'Edtech', 'Proptech', 'Healthtech',
  'E-commerce', 'Logística', 'Agtech', 'EnergyTech', 'Industria 4.0', 'Venture Capital', 'Otro',
] as const

export const COLUMN_COUNTRIES = [
  'Argentina', 'Bolivia', 'Brasil', 'Chile', 'Colombia', 'Costa Rica', 'Cuba', 'Ecuador',
  'El Salvador', 'España', 'Estados Unidos', 'Guatemala', 'Honduras', 'México', 'Nicaragua',
  'Panamá', 'Paraguay', 'Perú', 'Puerto Rico', 'República Dominicana', 'Uruguay', 'Venezuela',
  'LATAM (regional)', 'Global', 'Otro',
] as const

export const COLUMN_STAGES = [
  'Pre-semilla', 'Semilla', 'Serie A', 'Serie B', 'Serie C o posterior', 'Adquisición', 'No aplica',
] as const

export const SOURCE_KINDS = [
  { value: 'primaria', label: 'Primaria (comunicado, documento oficial, sitio de la empresa, entrevista propia)' },
  { value: 'prensa', label: 'Prensa (medio periodístico)' },
  { value: 'dato', label: 'Dato (base de datos pública)' },
  { value: 'declarado', label: 'Declarado (lo dicen los fundadores, sin verificación independiente)' },
] as const

export type SourceKind = (typeof SOURCE_KINDS)[number]['value']

// Dominios que no se aceptan como fuente. Editable: agrega uno por línea.
export const BLOCKED_SOURCE_DOMAINS = ['ecosistemastartup.com', 'descubre.vc']
