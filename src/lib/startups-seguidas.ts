import { createServiceClient } from '@/lib/supabase/server'
import { botonDe, type StartupSeguida } from './startups-seguidas-shared'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = () => createServiceClient() as any

/** true si la ruta es /autor/columna y esa columna está publicada. */
export async function historiaPublicada(path: string): Promise<boolean> {
  const m = /^\/([a-z0-9-]+)\/([a-z0-9-]+)$/i.exec(path)
  if (!m) return false
  const client = db()
  const { data: creator } = await client.from('sala_creators').select('id').eq('slug', m[1]).maybeSingle()
  if (!creator) return false
  const { data: post } = await client
    .from('sala_posts')
    .select('id')
    .eq('creator_id', creator.id)
    .eq('slug', m[2])
    .lte('published_at', new Date().toISOString())
    .maybeSingle()
  return !!post
}

// Si algo falla (o la migración no está aplicada) devuelve [] y la portada sigue en pie.
export async function getStartupsSeguidas(): Promise<StartupSeguida[]> {
  try {
    const client = db()
    const { data, error } = await client.from('sala_startups_seguidas').select('*').eq('visible', true).order('orden')
    if (error) {
      console.error('[startups-seguidas]', error.message)
      return []
    }
    const rows = (data ?? []) as Row[]
    const ids = rows.map((r) => r.semillero_id).filter(Boolean)
    const semillero = new Map<string, Row>()
    if (ids.length) {
      const { data: s } = await client.from('sala_semillero').select('id, slug, logo_url, is_active').in('id', ids)
      for (const x of (s ?? []) as Row[]) semillero.set(x.id, x)
    }
    return Promise.all(
      rows.map(async (r) => {
        const s = semillero.get(r.semillero_id)
        // Una ficha desactivada da 404: no se enlaza.
        const ficha = r.ficha_path ?? (s?.is_active && s.slug ? `/radar/semillero/${s.slug}` : null)
        const historia = r.historia_path && (await historiaPublicada(r.historia_path)) ? r.historia_path : null
        return {
          slug: r.slug,
          nombre: r.nombre,
          pais: r.pais,
          sector: r.sector,
          descripcion: r.descripcion,
          dato: r.dato_destacado,
          logoUrl: r.logo_url ?? s?.logo_url ?? null,
          previewUrl: r.preview_url,
          sitioUrl: r.sitio_url,
          figura: r.figura,
          colores: r.colores,
          boton: botonDe(historia, ficha, r.sitio_url),
        } satisfies StartupSeguida
      }),
    )
  } catch (err) {
    console.error('[startups-seguidas]', err)
    return []
  }
}
