import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { UPLOAD_CATEGORIES, type UploadCategory } from '@/lib/upload-config'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Esta ruta NO recibe el archivo. Las funciones de Vercel cortan el body en
// 4.5 MB, así que una imagen de 8 MB o una revista en PDF nunca llegarían.
// En vez de eso firma una URL de subida y el navegador sube directo a
// Supabase Storage, sin límite de tamaño intermedio.

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.ms-excel': 'xls',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
}

function formatMB(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 1024 * 1024 ? 1 : 0)} MB`
}

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status })
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return fail('Tienes que iniciar sesión para subir archivos.', 401)
  }

  let body: { filename?: string; contentType?: string; size?: number; category?: string }
  try {
    body = await request.json()
  } catch {
    return fail('Pedido inválido.', 400)
  }

  const filename = typeof body.filename === 'string' ? body.filename.slice(0, 200) : ''
  const contentType = typeof body.contentType === 'string' ? body.contentType : ''
  const size = Number(body.size)
  const category = body.category as UploadCategory

  const rules = UPLOAD_CATEGORIES[category]
  if (!rules) {
    return fail(`Tipo de adjunto no soportado: ${body.category}.`, 400)
  }

  if (!(rules.mimes as readonly string[]).includes(contentType)) {
    return fail(
      `"${filename}" no es un formato de ${rules.label} aceptado (${contentType || 'tipo desconocido'}).`,
      415
    )
  }

  if (!Number.isFinite(size) || size <= 0) {
    return fail('No se pudo determinar el tamaño del archivo.', 400)
  }

  if (size > rules.maxSize) {
    return fail(
      `"${filename}" pesa ${formatMB(size)} — el límite para ${rules.label} es ${formatMB(rules.maxSize)}.`,
      413
    )
  }

  const ext = EXT_BY_MIME[contentType] ?? 'bin'
  const path = `${user.id}/${crypto.randomUUID()}.${ext}`

  const service = createServiceClient()
  const bucket = rules.bucket
  const { data, error } = await service.storage.from(bucket).createSignedUploadUrl(path)

  if (error || !data) {
    console.error('[upload] no se pudo firmar la subida:', error)
    return fail('No se pudo preparar la subida. Inténtalo de nuevo en un momento.', 502)
  }

  // El bucket privado no tiene URL pública: la página firma una por lector.
  const publicUrl =
    bucket === 'media'
      ? service.storage.from(bucket).getPublicUrl(path).data.publicUrl
      : null

  return NextResponse.json({
    bucket,
    path: data.path,
    token: data.token,
    publicUrl,
  })
}
