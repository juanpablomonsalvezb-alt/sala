import { requireOfficial } from '@/lib/fundadores/server'
import StartupEditor, { type Fila } from './_client'

export const dynamic = 'force-dynamic'

export default async function AdminStartupsPage() {
  const { admin } = await requireOfficial()
  const { data, error } = await admin
    .from('sala_startups_seguidas')
    .select('slug, nombre, orden, visible, logo_url, preview_url, sitio_url, historia_path')
    .order('orden')

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-3xl px-4 py-8 pb-16">
        <h1 className="font-serif text-[28px] font-bold text-[#121212]">Startups que seguimos</h1>
        <p className="mt-1 mb-6 text-[14px] text-[#5B6068]">La sección de la portada. Cada startup se guarda por separado.</p>
        {error
          ? <p className="text-[14px] text-[#B00020]">No se pudo leer la tabla: {error.message}</p>
          : (data as Fila[]).map((f) => <StartupEditor key={f.slug} fila={f} />)}
      </div>
    </div>
  )
}
