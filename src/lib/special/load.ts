// Lo que un especial muestra y no vive en sus bloques: fuentes públicas y medidas de las imágenes.
import { createServiceClient } from '@/lib/supabase/server'

export type PublicSource = { title: string; publisher: string | null; url: string }
export type ImageSizes = Record<string, { width: number; height: number }>

/** Solo datos públicos. Quien llama ya comprobó que la persona puede ver la columna. */
export async function loadSpecialExtras(postId: string): Promise<{ sources: PublicSource[]; sizes: ImageSizes }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = createServiceClient() as any
  const [{ data: sources }, { data: assets }] = await Promise.all([
    db.from('sala_post_sources').select('title, publisher, url').eq('post_id', postId).eq('is_public', true).order('position', { ascending: true }),
    db.from('sala_post_assets').select('id, width, height').eq('post_id', postId),
  ])
  return {
    sources: (sources ?? []) as PublicSource[],
    sizes: Object.fromEntries(((assets ?? []) as { id: string; width: number; height: number }[]).map(({ id, width, height }) => [id, { width, height }])),
  }
}
