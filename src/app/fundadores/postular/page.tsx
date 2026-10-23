import type { Metadata } from 'next'
import FounderWizard from './_form'

export const metadata: Metadata = {
  title: 'Postula tu startup o idea — Nebbuler',
  description:
    'Cuéntanos qué estás construyendo. Revisamos cada postulación y, si encaja, nos ponemos en contacto para evaluar tu caso.',
  alternates: { canonical: 'https://nebbuler.com/fundadores/postular' },
  robots: { index: false, follow: true },
}

export default function PostularFundadorPage() {
  return <FounderWizard />
}
