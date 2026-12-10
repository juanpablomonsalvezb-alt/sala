// Contenido y etiquetas compartidas del portal de Nebbuler Fundadores.
// Las guías y la agenda viven aquí mientras se redactan; cuando haya volumen
// pasan a una tabla con panel de edición.

export const COUNTRIES = ['Argentina', 'Chile', 'México', 'Colombia', 'Perú', 'Uruguay'] as const
export type Country = (typeof COUNTRIES)[number]

export const COUNTRY_FLAGS: Record<Country, string> = {
  Argentina: '🇦🇷', Chile: '🇨🇱', 'México': '🇲🇽', Colombia: '🇨🇴', 'Perú': '🇵🇪', Uruguay: '🇺🇾',
}

export const MILESTONE_KINDS = [
  { value: 'producto', label: 'Producto lanzado' },
  { value: 'cliente', label: 'Primer cliente o piloto' },
  { value: 'ingresos', label: 'Ingresos' },
  { value: 'equipo', label: 'Equipo' },
  { value: 'premio', label: 'Premio o convocatoria' },
  { value: 'ronda', label: 'Ronda' },
  { value: 'otro', label: 'Otro' },
] as const

// Orden del recorrido de un hito. 'descartado' queda fuera del recorrido.
export const MILESTONE_STEPS = [
  { value: 'enviado', label: 'Enviado' },
  { value: 'en_revision', label: 'En revisión' },
  { value: 'columna', label: 'Columna' },
  { value: 'boletin', label: 'Boletín' },
] as const
export type MilestoneStatus = (typeof MILESTONE_STEPS)[number]['value'] | 'descartado'

export const TESTER_ZONES = [
  { value: 'pais', label: 'Mi país' },
  { value: 'ciudad', label: 'Mi ciudad' },
  { value: 'latam', label: 'Toda LATAM' },
] as const

export const TESTER_TASKS = [
  { value: 'prueba_30', label: 'Probar el producto 30 minutos' },
  { value: 'sesion_guiada', label: 'Sesión guiada con grabación' },
  { value: 'uso_semana', label: 'Usarlo durante una semana' },
] as const

export const TESTER_STATUS_LABEL: Record<string, string> = {
  solicitado: 'Solicitado',
  confirmado: 'Confirmado',
  en_curso: 'En curso',
  entregado: 'Informe entregado',
  cancelado: 'Cancelado',
}

export type GuideStep = { title: string; summary: string; status: 'por_redactar' | 'por_contactar' | 'publicada' }

// Esqueleto por país. Los pasos se completan con colaboradores locales.
export const GUIDES: Record<string, { collaborator: string | null; steps: GuideStep[] }> = {
  Argentina: {
    collaborator: null,
    steps: [
      { title: 'Elegir el tipo de sociedad', summary: 'Comparar las opciones habituales para startups, con requisitos, costos y plazos.', status: 'por_redactar' },
      { title: 'Constituir la sociedad paso a paso', summary: 'Trámites, documentos y tiempos reales.', status: 'por_redactar' },
      { title: 'Acuerdo de cofundadores', summary: 'Reparto de acciones, vesting y salida. Plantilla revisada por abogado local.', status: 'por_contactar' },
      { title: 'Impuestos y cuenta bancaria', summary: 'Inscripciones necesarias antes de facturar y opciones para cobrar.', status: 'por_contactar' },
      { title: 'Fondos y programas locales', summary: 'Mapa de programas públicos y privados. Se alimenta de la agenda de convocatorias.', status: 'por_redactar' },
    ],
  },
}

export const GUIDE_STATUS_LABEL: Record<GuideStep['status'], string> = {
  por_redactar: 'Por redactar',
  por_contactar: 'Por contactar',
  publicada: 'Publicada',
}

export type Call = {
  name: string
  kind: 'Aceleradora' | 'Fondo' | 'Subvención' | 'Concurso'
  country: string // un país, o 'LATAM'
  stage: string
  deadline: string // texto libre: fecha o 'Abierta todo el año'
  url: string
}

// Vacía hasta que el equipo cargue convocatorias verificadas. No se inventan.
export const CALLS: Call[] = []

export function guideFor(country: string | null) {
  return (country && GUIDES[country]) || null
}
