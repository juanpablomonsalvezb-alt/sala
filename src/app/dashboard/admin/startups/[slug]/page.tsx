import { notFound } from 'next/navigation'
import { fichaHeredada, leerStartups, requireAdminStartups } from '@/lib/startups-admin'
import { historiaPublicada } from '@/lib/startups-seguidas'
import Editor from './_editor'

export const dynamic = 'force-dynamic'

export default async function EditarStartupPage({ params }: { params: Promise<{ slug: string }> }) {
  const { db } = await requireAdminStartups()
  const { slug } = await params
  const { filas, semillero } = await leerStartups(db)
  const f = filas.find((x) => x.slug === slug)
  if (!f) notFound()
  const s = f.semillero_id ? semillero.get(f.semillero_id) : undefined

  return (
    <Editor
      // Tras guardar, el formulario arranca desde lo que quedó en la base.
      key={f.updated_at}
      slug={f.slug}
      inicial={{
        nombre: f.nombre,
        pais: f.pais,
        sector: f.sector,
        descripcion: f.descripcion,
        dato: f.dato_destacado,
        logoUrl: f.logo_url ?? '',
        previewUrl: f.preview_url ?? '',
        sitioUrl: f.sitio_url ?? '',
        fichaPath: f.ficha_path ?? '',
        historiaPath: f.historia_path ?? '',
        figura: f.figura,
        colores: f.colores,
        visible: f.visible,
      }}
      historiaVigente={!!f.historia_path && (await historiaPublicada(f.historia_path))}
      semillero={s ? { ficha: fichaHeredada(s), logo: s.logo_url, descripcion: s.tagline, delFundador: !!s.startup_id } : null}
    />
  )
}
