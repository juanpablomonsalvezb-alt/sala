import type { Metadata } from 'next'
import FounderWizard from './_form'

export const metadata: Metadata = {
  title: 'Postula tu startup o idea — Nebbuler',
  description:
    'Cuéntanos qué estás construyendo. Revisamos cada postulación y te respondemos en 72 horas.',
  alternates: { canonical: 'https://nebbuler.com/fundadores/postular' },
  robots: { index: false, follow: true },
}

export default function PostularFundadorPage() {
  return <FounderWizard />
}
