/** "2026-12-21" → "21 de diciembre de 2026". Lo que no sea una fecha se muestra tal cual. */
export function formatDate(iso: string): string {
  const date = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso)
  // Solo fechas ISO: Date también "entiende" textos como "marzo de 2026" y les inventa el día.
  if (!/^\d{4}-\d{2}-\d{2}(T|$)/.test(iso) || Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Santiago' }).format(date)
}
