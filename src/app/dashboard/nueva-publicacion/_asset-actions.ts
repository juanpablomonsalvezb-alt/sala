'use server'

// Imágenes de un especial: registro tras la subida, créditos y permisos.
import { requireOwnPost } from '@/lib/preview/owner'
import { createServiceClient } from '@/lib/supabase/server'
import { imageInfo } from '@/lib/special/image-info'

export type Asset = {
  id: string
  storage_path: string
  width: number
  height: number
  credit: string
  provenance: string
  permission: 'pendiente' | 'autorizada' | 'restringida'
  permission_ref: string | null
}

const COLUMNS = 'id, storage_path, width, height, credit, provenance, permission, permission_ref'

export async function listAssets(postId: string): Promise<Asset[]> {
  const own = await requireOwnPost(postId)
  if (!own) return []
  const { data } = await own.db.from('sala_post_assets').select(COLUMNS).eq('post_id', postId).order('created_at')
  return (data ?? []) as Asset[]
}

/** El navegador ya subió el archivo a especiales/{postId}/…; aquí se comprueba y se registra. */
export async function registerAsset(postId: string, path: string): Promise<{ asset?: Asset; error?: string }> {
  const own = await requireOwnPost(postId)
  if (!own?.creator.is_official) return { error: 'No tienes permiso.' }
  if (!new RegExp(`^${postId}/[0-9a-f-]{36}\\.(png|jpg|webp)$`).test(path)) return { error: 'Ruta no válida.' }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const storage = (createServiceClient() as any).storage.from('especiales')
  const { data: file } = await storage.download(path)
  if (!file) return { error: 'No llegó el archivo.' }
  const bytes = new Uint8Array(await file.arrayBuffer())
  const info = imageInfo(bytes)
  if (!info) {
    await storage.remove([path])
    return { error: 'Solo se aceptan imágenes PNG, JPG o WebP.' }
  }
  const sha256 = Buffer.from(await crypto.subtle.digest('SHA-256', bytes)).toString('hex')
  const { data: same } = await own.db.from('sala_post_assets').select(COLUMNS).eq('post_id', postId).eq('sha256', sha256).maybeSingle()
  if (same) {
    await storage.remove([path])
    return { asset: same as Asset }
  }
  const { data, error } = await own.db.from('sala_post_assets')
    .insert({ post_id: postId, storage_path: path, sha256, mime: info.mime, width: info.width, height: info.height, bytes: bytes.length })
    .select(COLUMNS).single()
  if (error) return { error: 'No se pudo registrar la imagen.' }
  return { asset: data as Asset }
}

export async function updateAsset(
  postId: string,
  assetId: string,
  input: { credit: string; provenance: string; permission: Asset['permission']; permissionRef: string },
): Promise<{ asset?: Asset; error?: string }> {
  const own = await requireOwnPost(postId)
  if (!own) return { error: 'No tienes permiso.' }
  const permission = ['pendiente', 'autorizada', 'restringida'].includes(input.permission) ? input.permission : 'pendiente'
  const ref = String(input.permissionRef ?? '').trim().slice(0, 500)
  if (permission === 'autorizada' && !ref) return { error: 'Para marcarla como autorizada, anota dónde consta la autorización.' }
  const { data, error } = await own.db.from('sala_post_assets')
    .update({
      credit: String(input.credit ?? '').trim().slice(0, 200),
      provenance: String(input.provenance ?? '').trim().slice(0, 300),
      permission,
      permission_ref: ref || null,
      permission_by: permission === 'autorizada' ? own.user.id : null,
      permission_at: permission === 'autorizada' ? new Date().toISOString() : null,
    })
    .eq('id', assetId).eq('post_id', postId).select(COLUMNS).single()
  if (error) return { error: 'No se pudo guardar.' }
  return { asset: data as Asset }
}
