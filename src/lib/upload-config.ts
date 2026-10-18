// Categorías de adjunto, compartidas por el cliente y la ruta que firma la
// subida. El cliente valida para dar un error rápido; el servidor revalida
// porque el cliente es una sugerencia, no la regla.

export type UploadCategory = 'image' | 'pdf' | 'document' | 'revista'

// `bucket` decide dónde cae el archivo y si su URL es pública. Todo lo que se
// incrusta en el cuerpo de una publicación va al bucket público; la edición de
// la Revista va al privado porque puede estar detrás del paywall.
export const UPLOAD_CATEGORIES = {
  image: {
    bucket: 'media',
    maxSize: 8 * 1024 * 1024, // 8 MB
    mimes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
    label: 'imagen',
    accept: 'image/jpeg,image/png,image/webp,image/avif',
  },
  pdf: {
    bucket: 'media',
    maxSize: 8 * 1024 * 1024, // 8 MB — PDFs incrustados dentro de una columna
    mimes: ['application/pdf'],
    label: 'PDF',
    accept: 'application/pdf',
  },
  document: {
    bucket: 'media',
    maxSize: 16 * 1024 * 1024, // 16 MB
    mimes: [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ],
    label: 'documento',
    accept: '.xlsx,.xls,.docx,.pptx',
  },
  // La edición de la Revista: un PDF diseñado, de alta calidad. Es el caso
  // que justifica subir directo a Storage en vez de pasar por Vercel.
  revista: {
    bucket: 'revistas',
    maxSize: 50 * 1024 * 1024, // 50 MB
    mimes: ['application/pdf'],
    label: 'la edición en PDF',
    accept: 'application/pdf',
  },
} as const satisfies Record<
  UploadCategory,
  {
    bucket: 'media' | 'revistas'
    maxSize: number
    mimes: readonly string[]
    label: string
    accept: string
  }
>

export function formatMB(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 1024 * 1024 ? 1 : 0)} MB`
}
