import { leerStartups, requireAdminStartups } from '@/lib/startups-admin'
import Lista from './_lista'

export const dynamic = 'force-dynamic'

export default async function AdminStartupsPage() {
  const { db } = await requireAdminStartups()
  const { filas, semillero } = await leerStartups(db)
  const items = filas.map((f) => ({
    slug: f.slug,
    nombre: f.nombre,
    categoria: f.sector,
    visible: f.visible,
    logoUrl: f.logo_url ?? (f.semillero_id ? semillero.get(f.semillero_id)?.logo_url ?? null : null),
    editado: new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Santiago' }).format(new Date(f.updated_at)),
  }))
  return <Lista items={items} />
}
