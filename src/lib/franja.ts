// Franja "Especial Nebbuler" de la portada, vista desde el administrador.
export type PortadaActiva = { id: string; titulo: string }
export type FranjaPendiente = { reemplaza: string | null; requiereConfirmacion: boolean }
export type FranjaAdmin = { activo: PortadaActiva | null; pendientes: Record<string, FranjaPendiente> }
/** `cambio` = la persona tocó el interruptor; si no, guardar no altera la selección. */
export type FranjaInput = { activar: boolean; cambio: boolean; esperado: string | null }

/** Usa la sesión de quien edita: aplica RLS. null = no se pudo leer (p. ej. falta la migración). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getFranjaAdmin(db: any): Promise<FranjaAdmin | null> {
  const [sel, pend] = await Promise.all([
    db.from('sala_portada_especial').select('post_id').maybeSingle(),
    db.from('sala_portada_pendiente').select('post_id, reemplaza, requiere_confirmacion'),
  ])
  if (sel.error || pend.error) return null
  let activo: PortadaActiva | null = null
  if (sel.data?.post_id) {
    const { data } = await db.from('sala_posts').select('id, title').eq('id', sel.data.post_id).maybeSingle()
    if (data) activo = { id: data.id, titulo: data.title }
  }
  const rows = (pend.data ?? []) as { post_id: string; reemplaza: string | null; requiere_confirmacion: boolean }[]
  return {
    activo,
    pendientes: Object.fromEntries(rows.map((r) => [r.post_id, { reemplaza: r.reemplaza, requiereConfirmacion: r.requiere_confirmacion }])),
  }
}
