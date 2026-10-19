// Genera una portada a partir de la primera página de un PDF, para la
// Edición de la Revista cuando el creador no sube una portada a mano.
// Todo corre en el navegador (sin libs nativas de canvas en serverless).

'use client'

export async function generatePdfCoverFile(file: File): Promise<File> {
  const pdfjsLib = await import('pdfjs-dist')
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`

  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  const page = await pdf.getPage(1)

  const viewport = page.getViewport({ scale: 1.8 })
  const canvas = document.createElement('canvas')
  canvas.width = viewport.width
  canvas.height = viewport.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No se pudo crear el canvas para generar la portada.')

  await page.render({ canvas, canvasContext: context, viewport }).promise

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.85)
  )
  if (!blob) throw new Error('No se pudo generar la imagen de portada desde el PDF.')

  return new File([blob], 'revista-cover.jpg', { type: 'image/jpeg' })
}
