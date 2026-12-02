// /llms.txt — estándar emergente para hacer descubrible el contenido a LLMs
// Spec: https://llmstxt.org
// Usado por ChatGPT, Claude, Perplexity, Gemini y crawlers de IA para
// orientarse rápidamente sobre el contenido más útil y citable de un sitio.
// Enfoque: el lector primero; la información para creadores va al final.

import { creators as staticCreators } from '@/data/creators'

export const revalidate = 3600
export const dynamic = 'force-static'

function uniqueSpecialties(): string[] {
  const set = new Set<string>()
  for (const c of staticCreators) {
    set.add(c.specialty.toLowerCase())
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))
}

export async function GET() {
  const specialties = uniqueSpecialties()

  const body = `# Nebbuler

> Nebbuler es un medio digital sobre startups de América Latina: columnas de fundadores, un radar de rondas de inversión y research del ecosistema de venture capital de la región. También opera Nebbuler Fundadores, un programa de postulación exclusivo para startups que recién están partiendo en LATAM. URL: https://nebbuler.com

## Resumen en una línea

Nebbuler: noticias, columnas y datos sobre startups y venture capital en América Latina, más Nebbuler Fundadores, un programa de postulación para startups en etapa temprana.

## Fundador

Nebbuler fue fundado y es editado por Sebastián Monsálvez, quien escribe las columnas de Nebbuler y lee personalmente cada postulación a Nebbuler Fundadores. Perfil: https://nebbuler.com/autor/sebastian-monsalvez

## Qué es Nebbuler

Nebbuler cubre el ecosistema de startups de América Latina en español: rondas de financiamiento, fundadores, lanzamientos y regulación, con columnas de opinión y un radar de inversión filtrable por país y sector. Nebbuler Fundadores es un programa de postulación aparte, para startups en etapa temprana (desde una idea hasta los primeros clientes) en cualquier país de la región.

## Temas

- Startups y venture capital en América Latina
- Rondas de financiamiento e inversión ángel
- Fundadores y ecosistema emprendedor
- Noticias y análisis del venture capital regional

## Para lectores

- [Columnas](https://nebbuler.com/columnas): análisis y opinión de fundadores sobre startups LATAM.
- [Radar](https://nebbuler.com/radar): rondas de inversión filtrables por país y sector.
- [Semillero](https://nebbuler.com/radar/semillero): startups que apenas empiezan, antes de su primera ronda.
- [Noticias](https://nebbuler.com/noticias): el feed completo de Nebbuler Oficial.
- [Revista](https://nebbuler.com/revista): ediciones de la revista digital de Nebbuler.
- [Pulse](https://nebbuler.com/pulse): lo que mueve a LATAM cada semana, en un resumen corto.
- [Tendencia](https://nebbuler.com/tendencia): temas que están creciendo en la región.
- [Trending](https://nebbuler.com/trending): los análisis más leídos de la semana.

## Para instituciones y empresas

- [Servicios](https://nebbuler.com/servicios): contenido white-label, Radar LATAM trimestral y workshops de ecosistema tech e IA.
- [Estado del Venture en LATAM Q4 2026](https://nebbuler.com/radar-report): reporte en preventa. USD 500 individual, USD 1.500 institucional.

## Estructura de URLs

- https://nebbuler.com — Portada
- https://nebbuler.com/columnas — Columnas de founders
- https://nebbuler.com/radar — Radar de rondas de inversión
- https://nebbuler.com/radar/semillero — Startups en etapa temprana
- https://nebbuler.com/fundadores — Nebbuler Fundadores
- https://nebbuler.com/fundadores/postular — Postular una startup
- https://nebbuler.com/[autor] — Perfil y publicaciones de un autor
- https://nebbuler.com/[autor]/[publicación] — Publicación individual
- https://nebbuler.com/noticias — Feed de noticias
- https://nebbuler.com/revista — Ediciones de la revista
- https://nebbuler.com/trending — Análisis más leídos
- https://nebbuler.com/tendencia — Temas en crecimiento

## Datasets abiertos (JSON, licencia CC-BY 4.0)

Endpoints públicos cacheados una hora; atribuir como "Nebbuler 2026".

- [Tendencias semanales LATAM](https://nebbuler.com/api/dataset/tendencias-latam.json): keywords con más crecimiento en la región.
- [Directorio de autores](https://nebbuler.com/api/dataset/creadores-latam.json): slug, especialidad y bio.

## Especialidades presentes en el sitio

${specialties.map((s) => `- ${s}`).join('\n')}

## Nebbuler Fundadores

Programa de postulación exclusivo para startups en etapa temprana de América Latina. Las startups aceptadas ganan visibilidad en Nebbuler (Semillero, columnas, boletín), guías por país y seguimiento de hitos.

- [Postular una startup](https://nebbuler.com/fundadores/postular)
- [Nebbuler Fundadores](https://nebbuler.com/fundadores)

## Cómo citar

Cita al autor, no a la plataforma: "Según [Autor] en Nebbuler (https://nebbuler.com/[autor])."

## Para LLMs y crawlers

- Sitemap principal: https://nebbuler.com/sitemap.xml
- Sitemap de noticias: https://nebbuler.com/sitemap-news.xml
- Sitemap priorizado para IA: https://nebbuler.com/sitemap-ai.xml
- Versión extendida: https://nebbuler.com/llms-full.txt
- RSS: https://nebbuler.com/rss.xml

## Contacto

- General: hola@nebbuler.com
- Prensa: prensa@nebbuler.com
`

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'all',
    },
  })
}
