import type { FounderStartup } from './server'

export function profileChecklist(s: FounderStartup) {
  const items = [
    { label: 'Nombre y cargo', done: !!(s.founder_name?.trim() && s.founder_role?.trim()) },
    { label: 'Logo de la startup', done: !!s.logo_url },
    { label: 'País y etapa', done: !!(s.country && s.stage) },
    { label: 'Descripción del problema', done: (s.pitch?.trim().length ?? 0) >= 20 },
    { label: 'Sector y qué necesitas ahora', done: !!(s.sector?.trim() && s.ask?.trim()) },
    { label: 'Web o enlace', done: !!s.website_url?.trim() },
    { label: 'Autorización para mostrar tu perfil', done: s.showcase_consent },
  ]
  const done = items.filter((i) => i.done).length
  return { items, pct: Math.round((done / items.length) * 100) }
}

export type VisibilityLevel = {
  key: 'semillero' | 'columna' | 'inversores'
  title: string
  description: string
  requirement: string
  reached: boolean
  reachedLabel: string
}

// Los dos últimos niveles los decide el equipo (estado del hito). El primero
// queda "listo para revisión" cuando la ficha está al 80% y autorizada.
export function visibilityLevels(s: FounderStartup, milestoneStatuses: string[]): VisibilityLevel[] {
  const { pct } = profileChecklist(s)
  return [
    {
      key: 'semillero',
      title: 'Semillero',
      description: 'Perfil de tu startup en el Radar de Nebbuler, entre los proyectos que recién parten.',
      requirement: 'Ficha al 80% o más, autorización marcada y visto bueno del equipo.',
      reached: pct >= 80 && s.showcase_consent,
      reachedLabel: 'Lista para revisión',
    },
    {
      key: 'columna',
      title: 'Columna',
      description: 'Una columna que presenta a tu startup o cuenta uno de tus hitos.',
      requirement: 'Un hito revisado y aprobado por el equipo editorial.',
      reached: milestoneStatuses.some((st) => st === 'columna' || st === 'boletin'),
      reachedLabel: 'Publicada',
    },
    {
      key: 'inversores',
      title: 'Boletín a inversores',
      description: 'Tu avance llega a los inversores suscritos al boletín.',
      requirement: 'Columna publicada y métricas que se puedan verificar.',
      reached: milestoneStatuses.includes('boletin'),
      reachedLabel: 'Enviado',
    },
  ]
}
