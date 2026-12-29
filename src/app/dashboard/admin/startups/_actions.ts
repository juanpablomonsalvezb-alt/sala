'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { fichaHeredada, leerStartups, requireAdminStartups } from '@/lib/startups-admin'
import { historiaPublicada } from '@/lib/startups-seguidas'
import { COLORES_POR_FIGURA, LIMITES, validarStartup, type Formulario } from '@/lib/startups-seguidas-shared'

export type Resultado = { ok?: boolean; error?: string }

const slugify = (v: string) =>
  v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50)

function refrescar() {
  revalidatePath('/')
  revalidatePath('/radar/semillero', 'layout')
  revalidatePath('/dashboard/admin/startups', 'layout')
}

// El mensaje del trigger ya viene escrito para la persona; el resto no se muestra.
function traducir(e: { code?: string; message: string }) {
  console.error('[startups-admin]', e.code, e.message)
  return e.message.startsWith('Para mostrarla') ? e.message : 'No se pudo guardar. Inténtalo de nuevo.'
}

export async function guardarStartup(slug: string, entrada: Formulario): Promise<Resultado> {
  const { db } = await requireAdminStartups()
  const { filas, semillero } = await leerStartups(db)
  const actual = filas.find((f) => f.slug === slug)
  if (!actual) return { error: 'Esa startup no existe.' }
  const sem = actual.semillero_id ? semillero.get(actual.semillero_id) : undefined

  const t = (v: unknown) => String(v ?? '').trim()
  const f: Formulario = {
    nombre: t(entrada.nombre),
    pais: t(entrada.pais),
    sector: t(entrada.sector),
    descripcion: t(entrada.descripcion),
    dato: t(entrada.dato),
    logoUrl: t(entrada.logoUrl),
    previewUrl: t(entrada.previewUrl),
    sitioUrl: t(entrada.sitioUrl),
    fichaPath: t(entrada.fichaPath),
    historiaPath: t(entrada.historiaPath),
    figura: entrada.figura,
    colores: { ...entrada.colores },
    visible: entrada.visible === true,
  }

  const invalido = validarStartup(f, !!fichaHeredada(sem))
  if (invalido) return { error: invalido }

  // Imágenes: solo las subidas a nuestro Storage (o la que ya estaba).
  const base = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/startups/`
  for (const [nueva, previa] of [[f.logoUrl, actual.logo_url], [f.previewUrl, actual.preview_url]] as const) {
    if (nueva && nueva !== previa && !nueva.startsWith(base)) return { error: 'Una imagen no es válida. Súbela de nuevo.' }
  }
  if (f.fichaPath) {
    const m = /^\/radar\/semillero\/([a-z0-9-]+)$/i.exec(f.fichaPath)
    const { data } = m ? await db.from('sala_semillero').select('id').eq('slug', m[1]).eq('is_active', true).maybeSingle() : { data: null }
    if (!data) return { error: 'No existe una ficha publicada en esa ruta.' }
  }
  if (f.historiaPath && !(await historiaPublicada(f.historiaPath))) {
    return { error: 'No hay una columna publicada en esa ruta. Usa el formato /autor/titulo-de-la-columna.' }
  }

  // Nombre, país y sitio de una startup del Semillero se guardan allí. Si la ficha
  // viene del portal de fundadores, los administra el fundador.
  if (sem && !sem.startup_id) {
    const cambios: Record<string, string | null> = {}
    if (f.nombre !== actual.nombre) cambios.name = f.nombre
    if (f.pais !== actual.pais) {
      if (!f.pais) return { error: 'El país es obligatorio: esta startup también está en el Semillero.' }
      cambios.country_name = f.pais
    }
    if (f.sitioUrl !== (actual.sitio_url ?? '')) cambios.website_url = f.sitioUrl || null
    if (Object.keys(cambios).length) {
      const { data, error } = await db.from('sala_semillero')
        .update({ ...cambios, updated_at: new Date().toISOString() }).eq('id', sem.id).select('id')
      if (error || !data?.length) return { error: 'No se pudo actualizar el Semillero. No se guardó nada.' }
    }
  }

  const { data, error } = await db.from('sala_startups_seguidas')
    .update({
      nombre: f.nombre,
      pais: f.pais,
      sector: f.sector,
      descripcion: f.descripcion,
      dato_destacado: f.dato,
      logo_url: f.logoUrl || null,
      preview_url: f.previewUrl || null,
      sitio_url: f.sitioUrl || null,
      ficha_path: f.fichaPath || null,
      historia_path: f.historiaPath || null,
      figura: f.figura,
      colores: f.colores,
      visible: f.visible,
    })
    .eq('slug', slug)
    .select('slug')
  if (error) return { error: traducir(error) }
  if (!data?.length) return { error: 'No tienes permiso para guardar.' }
  refrescar()
  return { ok: true }
}

export async function cambiarVisibilidad(slug: string, visible: boolean): Promise<Resultado> {
  const { db } = await requireAdminStartups()
  const { data, error } = await db.from('sala_startups_seguidas').update({ visible: visible === true }).eq('slug', slug).select('slug')
  if (error) return { error: traducir(error) }
  if (!data?.length) return { error: 'No tienes permiso para guardar.' }
  refrescar()
  return { ok: true }
}

export async function moverStartup(slug: string, paso: -1 | 1): Promise<Resultado> {
  const { db } = await requireAdminStartups()
  const { filas } = await leerStartups(db)
  const i = filas.findIndex((f) => f.slug === slug)
  const j = i + (paso === -1 ? -1 : 1)
  if (i < 0 || j < 0 || j >= filas.length) return {}
  const orden = filas.map((f) => f.slug)
  ;[orden[i], orden[j]] = [orden[j], orden[i]]
  // Se renumera todo, así no quedan posiciones repetidas. Solo se escribe lo que cambia.
  for (const [n, s] of orden.entries()) {
    if (filas.find((f) => f.slug === s)!.orden === n + 1) continue
    const { error } = await db.from('sala_startups_seguidas').update({ orden: n + 1 }).eq('slug', s)
    if (error) return { error: traducir(error) }
  }
  refrescar()
  return { ok: true }
}

export async function crearStartup(_prev: Resultado, fd: FormData): Promise<Resultado> {
  const { db } = await requireAdminStartups()
  const nombre = String(fd.get('nombre') ?? '').trim().slice(0, LIMITES.nombre.max)
  if (!nombre) return { error: 'Escribe el nombre.' }
  const { filas } = await leerStartups(db)
  const raiz = slugify(nombre) || 'startup'
  let slug = raiz
  for (let n = 2; filas.some((f) => f.slug === slug); n++) slug = `${raiz}-${n}`
  const { error } = await db.from('sala_startups_seguidas').insert({
    slug,
    nombre,
    pais: '',
    sector: '',
    descripcion: '',
    dato_destacado: '',
    visible: false,
    orden: Math.max(0, ...filas.map((f) => f.orden)) + 1,
    figura: 'archinode',
    colores: COLORES_POR_FIGURA.archinode,
  })
  if (error) return { error: traducir(error) }
  refrescar()
  redirect(`/dashboard/admin/startups/${slug}`)
}

/** La imagen llega ya optimizada por el navegador; aquí se vuelve a comprobar. */
export async function subirImagen(fd: FormData): Promise<{ url?: string; error?: string }> {
  const { db } = await requireAdminStartups()
  const archivo = fd.get('archivo')
  if (!(archivo instanceof File) || !archivo.size) return { error: 'No llegó ningún archivo.' }
  if (archivo.size > 1_000_000) return { error: 'La imagen sigue pesando más de 1 MB. Usa una más liviana.' }
  const bytes = new Uint8Array(await archivo.arrayBuffer())
  // El tipo se decide por el contenido, no por el nombre ni por lo que diga el navegador.
  const es = (firma: number[], desde = 0) => firma.every((b, i) => bytes[desde + i] === b)
  const tipo = es([0x89, 0x50, 0x4e, 0x47]) ? ['png', 'image/png']
    : es([0xff, 0xd8, 0xff]) ? ['jpg', 'image/jpeg']
    : es([0x52, 0x49, 0x46, 0x46]) && es([0x57, 0x45, 0x42, 0x50], 8) ? ['webp', 'image/webp']
    : null
  if (!tipo) return { error: 'Solo se aceptan imágenes PNG, JPG o WebP.' }
  const path = `${crypto.randomUUID()}.${tipo[0]}`
  const { error } = await db.storage.from('startups').upload(path, bytes, { contentType: tipo[1], cacheControl: '31536000' })
  if (error) {
    console.error('[startups-admin] upload', error.message)
    return { error: 'No se pudo subir la imagen.' }
  }
  return { url: db.storage.from('startups').getPublicUrl(path).data.publicUrl }
}
