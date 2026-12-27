import type { Metadata } from 'next'

// Metadatos genéricos: el enlace no revela nada al compartirse, y nada se indexa.
const title = 'Vista previa privada'
const description = 'Contenido privado de Nebbuler.'

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false, noarchive: true, nocache: true },
  referrer: 'no-referrer',
  alternates: { canonical: null, languages: {} },
  openGraph: { title, description, images: [] },
  twitter: { card: 'summary', title, description, images: [] },
}

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
