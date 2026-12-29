import { getCloudflareContext } from '@opennextjs/cloudflare'

/** Anchos permitidos en /especiales/media/{id}?w= */
export const WIDTHS = [320, 640]

type Images = {
  input(s: ReadableStream): {
    transform(o: { width: number; fit: 'scale-down' }): { output(o: { format: 'image/webp'; quality: number }): Promise<{ response(): Response }> }
  }
}

/** WebP más angosto con el servicio de imágenes de Cloudflare. null = usar el original (p. ej. en local). */
export async function resizeImage(file: Blob, width: number): Promise<ArrayBuffer | null> {
  try {
    const images = (getCloudflareContext().env as unknown as { IMAGES?: Images }).IMAGES
    if (!images) return null
    const out = await images.input(file.stream()).transform({ width, fit: 'scale-down' }).output({ format: 'image/webp', quality: 82 })
    return await out.response().arrayBuffer()
  } catch {
    return null
  }
}
