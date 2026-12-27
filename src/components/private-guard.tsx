'use client'

import { usePathname } from 'next/navigation'

/** No monta nada de su contenido en las vistas previas privadas. */
export default function OutsidePreview({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  return path === '/preview' || path?.startsWith('/preview/') ? null : <>{children}</>
}
