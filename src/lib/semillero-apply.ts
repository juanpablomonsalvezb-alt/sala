// Configuración de las postulaciones al Semillero (banner de la portada).

// Cierre: viernes 29 de enero de 2027, 23:59 hora de Chile. Se puede sobrescribir con
// NEXT_PUBLIC_SEMILLERO_DEADLINE (ISO con offset), por ejemplo para la próxima cohorte.
export const SEMILLERO_APPLY_DEADLINE =
  process.env.NEXT_PUBLIC_SEMILLERO_DEADLINE || '2027-01-29T23:59:00-03:00'

// Mismo destino que el botón "Postular mi startup" del encabezado.
export const SEMILLERO_APPLY_FORM_URL = '/fundadores/postular'

// "Viernes 29 ene 2027 · 23:59 (Chile)", calculado desde la fecha de cierre.
export function formatDeadlineLabel(iso: string): string {
  const parts = new Intl.DateTimeFormat('es', {
    timeZone: 'America/Santiago',
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso))
  const p = (t: string) => parts.find((x) => x.type === t)?.value ?? ''
  const weekday = p('weekday').charAt(0).toUpperCase() + p('weekday').slice(1)
  const month = p('month').replace('.', '')
  return `${weekday} ${p('day')} ${month} ${p('year')} · ${p('hour')}:${p('minute')} (Chile)`
}
