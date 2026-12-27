'use server'

import { revalidatePath } from 'next/cache'
import { requireOfficial } from '@/lib/fundadores/server'
import { historiaPublicada } from '@/lib/startups-seguidas'

export type SaveResult = { ok?: boolean; error?: string }

const str = (fd: FormData, key: string) => String(fd.get(key) ?? '').trim().slice(0, 500)

function isOwnMediaUrl(value: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  return !!base && value.startsWith(`${base}/storage/v1/object/public/media/`)
}

export async function guardarStartup(_prev: SaveResult, fd: FormData): Promise<SaveResult> {
  const { admin } = await requireOfficial()

  const logo = str(fd, 'logo_url')
  const preview = str(fd, 'preview_url')
  // El logo en null hace que se use el del Semillero.
  if ([logo, preview].some((u) => u && !isOwnMediaUrl(u))) return { error: 'Una imagen no es válida. Súbela de nuevo.' }
  const sitio = str(fd, 'sitio_url')
  if (sitio && !/^https:\/\/[^\s]+\.[^\s]+$/.test(sitio)) return { error: 'El sitio debe empezar con https://' }
  const historia = str(fd, 'historia_path')
  if (historia && !(await historiaPublicada(historia))) {
    return { error: 'No hay una columna publicada en esa ruta. Usa el formato /autor/titulo-de-la-columna.' }
  }

  const { error } = await admin
    .from('sala_startups_seguidas')
    .update({
      orden: Number.parseInt(str(fd, 'orden'), 10) || 0,
      visible: fd.get('visible') === 'on',
      logo_url: logo || null,
      preview_url: preview || null,
      sitio_url: sitio || null,
      historia_path: historia || null,
      updated_at: new Date().toISOString(),
    })
    .eq('slug', str(fd, 'slug'))
  if (error) {
    console.error('[startups-seguidas] save', error.message)
    return { error: 'No se pudo guardar.' }
  }
  revalidatePath('/')
  return { ok: true }
}
