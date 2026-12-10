// Tipos y constantes del Semillero sin dependencias de servidor: importables desde Client Components.
export type SemilleroStage = 'idea' | 'prototipo' | 'primeros_clientes' | 'operando'

export const SEMILLERO_STAGES: { value: SemilleroStage; label: string }[] = [
  { value: 'idea', label: 'Solo una idea' },
  { value: 'prototipo', label: 'Prototipo o MVP' },
  { value: 'primeros_clientes', label: 'Primeros clientes' },
  { value: 'operando', label: 'Ya operando' },
]

export function stageLabel(stage: string): string {
  return SEMILLERO_STAGES.find((s) => s.value === stage)?.label ?? stage
}

// Nombre "de cuaderno de campo" de cada etapa: semilla, brote, plántula, planta.
export const STAGE_BOTANY: Record<SemilleroStage, string> = {
  idea: 'Semilla',
  prototipo: 'Brote',
  primeros_clientes: 'Plántula',
  operando: 'Planta',
}

export const LOOKING_FOR_OPTIONS = [
  { value: 'clientes_piloto', label: 'Clientes piloto' },
  { value: 'testers', label: 'Testers' },
  { value: 'mentoria', label: 'Mentoría' },
  { value: 'ronda', label: 'Una ronda' },
  { value: 'talento', label: 'Talento' },
  { value: 'alianzas', label: 'Alianzas' },
] as const

export function lookingForLabel(v: string): string {
  return LOOKING_FOR_OPTIONS.find((o) => o.value === v)?.label ?? v
}

// Insignias. Las dos primeras las marca Nebbuler a mano; las otras dos se
// calculan solas a partir de hechos verificables (no se pueden marcar a mano).
export const MANUAL_BADGES = [
  { value: 'revisada', label: 'Revisada por Nebbuler' },
  { value: 'entrevistada', label: 'Entrevistada' },
] as const

export const AUTO_BADGES = {
  columna: 'Con columna',
  hito: 'Hito verificado',
} as const

export const BADGE_LABEL: Record<string, string> = {
  ...Object.fromEntries(MANUAL_BADGES.map((b) => [b.value, b.label])),
  ...AUTO_BADGES,
}

export const INTRO_ROLES = [
  { value: 'inversor', label: 'Inversor o fondo' },
  { value: 'cliente', label: 'Cliente potencial' },
  { value: 'medio', label: 'Medio o prensa' },
  { value: 'mentor', label: 'Mentor o asesor' },
  { value: 'otro', label: 'Otro' },
] as const

export type Founder = { name: string; role?: string; photoUrl?: string; linkedinUrl?: string }
export type Metric = { label: string; value: string }
export type ProfileMilestone = { id: string; kind: string; title: string; body: string; date: string }

export type SemilleroProject = {
  id: string
  /** N.º de ficha: orden de ingreso al Semillero (el más antiguo es el 1). */
  number: number
  slug: string
  name: string
  tagline: string
  countryName: string
  flagEmoji: string
  stage: SemilleroStage
  sector: string | null
  founderName: string | null
  milestone: string | null
  websiteUrl: string | null
  linkedinUrl: string | null
  logoUrl: string | null
  problem: string | null
  solution: string | null
  founders: Founder[]
  lookingFor: string[]
  metrics: Metric[]
  coverUrl: string | null
  /** Manuales + automáticas, ya resueltas. */
  badges: string[]
  isFeatured: boolean
  isNew: boolean
  isUpdated: boolean
  createdAt: string
  updatedAt: string
  startupId: string | null
  /** Último hito aprobado (para la tarjeta). */
  latestMilestone: { title: string; date: string } | null
}
