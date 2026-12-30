// Imágenes de especiales desde el bucket privado. Se autoriza en cada solicitud:
// publicada → cualquiera; borrador → su autor o un enlace de vista previa vigente.
import { coverAssetId } from '@/lib/special/content'
import { cookieAllowsPost } from '@/lib/preview/access'
import { requireOwnPost } from '@/lib/preview/owner'
import { createServiceClient } from '@/lib/supabase/server'
import { resizeImage, WIDTHS } from '@/lib/special/resize'

export const dynamic = 'force-dynamic'

const missing = () => new Response('No disponible', { status: 404, headers: { 'Cache-Control': 'no-store' } })

export async function GET(request: Request, { params }: { params: Promise<{ assetId: string }> }) {
  const { assetId } = await params
  if (!/^[0-9a-f-]{36}$/.test(assetId)) return missing()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = createServiceClient() as any
  const { data: asset } = await db.from('sala_post_assets').select('post_id, storage_path, mime, permission').eq('id', assetId).maybeSingle()
  if (!asset) return missing()
  const { data: post } = await db.from('sala_posts').select('published_at, special_content, cover_image_url').eq('id', asset.post_id).maybeSingle()
  if (!post) return missing()

  // Pública solo si la columna está publicada y la imagen forma parte de ella.
  const isPublic = !!post.published_at && new Date(post.published_at).getTime() <= Date.now()
    && (JSON.stringify(post.special_content?.blocks ?? '').includes(assetId)
      || (coverAssetId(post.cover_image_url) === assetId && asset.permission === 'autorizada')
      || (post.special_content?.settings?.franja?.image?.assetId === assetId && asset.permission === 'autorizada'))
  if (!isPublic && !(await cookieAllowsPost(asset.post_id)) && !(await requireOwnPost(asset.post_id))) return missing()

  const { data: file } = await db.storage.from('especiales').download(asset.storage_path)
  if (!file) return missing()
  const width = Number(new URL(request.url).searchParams.get('w'))
  const small = WIDTHS.includes(width) ? await resizeImage(file, width) : null
  return new Response(small ?? file, {
    headers: {
      'Content-Type': small ? 'image/webp' : asset.mime,
      'X-Content-Type-Options': 'nosniff',
      // Poco tiempo en público para que despublicar surta efecto pronto.
      'Cache-Control': isPublic ? 'public, max-age=300' : 'private, no-store',
      ...(isPublic ? {} : { 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'Referrer-Policy': 'no-referrer' }),
    },
  })
}
