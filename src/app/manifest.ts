import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Nebbuler — Startups de LATAM, sin filtros',
    short_name: 'Nebbuler',
    description: 'La revista digital de startups de América Latina: rondas, fundadores y research del ecosistema de venture capital de la región.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6F4F1',
    theme_color: '#F6F4F1',
    orientation: 'portrait',
    categories: ['news', 'education', 'business'],
    lang: 'es',
    icons: [
      { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-384x384.png', sizes: '384x384', type: 'image/png' },
      { src: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
