'use client'

import { useCallback, useRef, useState } from 'react'
import { uploadFile, UPLOAD_CATEGORIES, type UploadCategory, type UploadResult } from '@/lib/upload-client'

// Un <input type="file"> de verdad, montado en el DOM y solo oculto a la vista.
// Antes el input se creaba con document.createElement y se descartaba: no se
// podía enfocar con el teclado, no lo veían los lectores de pantalla y no
// había forma de automatizar una prueba del flujo de subida.

export function useFileUpload(
  category: UploadCategory,
  onComplete: (result: UploadResult, file: File) => void,
) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const open = useCallback(() => {
    setError('')
    inputRef.current?.click()
  }, [])

  const handleChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      // Se limpia el valor para que elegir el mismo archivo dos veces seguidas
      // vuelva a disparar onChange.
      e.target.value = ''
      if (!file) return

      setUploading(true)
      try {
        onComplete(await uploadFile(file, category), file)
      } catch (err) {
        setError(err instanceof Error ? err.message : `No se pudo subir "${file.name}".`)
      } finally {
        setUploading(false)
      }
    },
    [category, onComplete]
  )

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept={UPLOAD_CATEGORIES[category].accept}
      onChange={handleChange}
      // No usamos `hidden`: algunos navegadores ignoran .click() en un input
      // display:none. Esto lo saca de la vista sin sacarlo del layout.
      style={{
        position: 'absolute',
        width: 1,
        height: 1,
        opacity: 0,
        overflow: 'hidden',
        clipPath: 'inset(50%)',
        pointerEvents: 'none',
      }}
      tabIndex={-1}
      data-upload-category={category}
    />
  )

  return { input, open, uploading, error, setError }
}
