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

export type SemilleroProject = {
  id: string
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
}
