// Cliente de subidas contra Supabase Storage.
// Reemplaza a UploadThing: sin servicio externo ni token que venza.
//
// El archivo NO pasa por nuestra API: pedimos una URL firmada y el navegador
// sube directo a Storage. Las funciones de Vercel cortan el body en 4.5 MB,
// así que proxear el archivo haría imposible una revista en PDF.

import { createClient } from '@/lib/supabase/client'
import { UPLOAD_CATEGORIES, formatMB, type UploadCategory } from '@/lib/upload-config'

export { UPLOAD_CATEGORIES, formatMB }
export type { UploadCategory }

// `url` es la URL pública directa; en el bucket privado viene vacía y lo que
// vale es `path`, que la página usa para firmar un acceso temporal.
export type UploadResult = {
  url: string
  name: string
  size: number
  path: string
  bucket: string
}

export async function uploadFile(file: File, category: UploadCategory): Promise<UploadResult> {
  const rules = UPLOAD_CATEGORIES[category]

  if (!(rules.mimes as readonly string[]).includes(file.type)) {
    throw new Error(
      `"${file.name}" no es un formato de ${rules.label} aceptado${file.type ? ` (${file.type})` : ''}.`
    )
  }

  if (file.size > rules.maxSize) {
    throw new Error(
      `"${file.name}" pesa ${formatMB(file.size)} — el límite es ${formatMB(rules.maxSize)}. Reduce el tamaño e inténtalo de nuevo.`
    )
  }

  // 1 — pedir la URL firmada
  let res: Response
  try {
    res = await fetch('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
        size: file.size,
        category,
      }),
    })
  } catch {
    throw new Error('No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.')
  }

  const payload = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(payload?.error ?? `No se pudo preparar la subida (error ${res.status}).`)
  }
  if (!payload?.path || !payload?.token || !payload?.bucket) {
    throw new Error('El servidor no devolvió una URL de subida válida.')
  }

  // 2 — subir directo a Storage
  const supabase = createClient()
  const { error } = await supabase.storage
    .from(payload.bucket)
    .uploadToSignedUrl(payload.path, payload.token, file, { contentType: file.type })

  if (error) {
    throw new Error(`No se pudo subir "${file.name}": ${error.message}`)
  }

  return {
    url: payload.publicUrl ?? '',
    name: file.name,
    size: file.size,
    path: payload.path,
    bucket: payload.bucket,
  }
}

/** Abre el selector de archivos y devuelve el archivo elegido (o null si canceló). */
export function pickFile(accept: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.onchange = () => resolve(input.files?.[0] ?? null)
    input.click()
  })
}
