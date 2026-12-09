// /llms-full.txt — versión extendida del estándar llms.txt
// Incluye contenido completo estructurado para que los LLMs hagan grounding
// profundo (citación con autor + URL + bio + excerpt).
//
// Spec base: https://llmstxt.org
// Robots y crawlers de ChatGPT, Claude, Perplexity y Gemini consumen esta URL
// como fuente canónica de información extensa sobre Nebbuler.

import { creators as staticCreators } from '@/data/creators'
import { createClient } from '@/lib/supabase/server'

export const revalidate = 3600

interface PostLite {
  title: string
  slug: string
  creatorSlug: string
  creatorName: string
  excerpt: string
  publishedAt: string
}

function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''
  return (
    !url.includes('placeholder') &&
    url.startsWith('https://') &&
    !key.includes('placeholder') &&
    key.length > 20
  )
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
}

function bandFromCount(n: number): string {
  if (n < 100) return 'menos de 100'
  if (n < 500) return '100 a 500'
  if (n < 1000) return '500 a 1000'
  return 'más de 1000'
}

async function fetchTopPosts(): Promise<PostLite[]> {
  if (!isSupabaseConfigured()) return []
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('sala_posts')
      .select('title, slug, content, published_at, creator:sala_creators(slug, name)')
      .eq('published', true)
      .order('published_at', { ascending: false })
      .limit(20)
    if (!data) return []
    return data.map((row: {
      title: string
      slug: string
      content: string
      published_at: string
      creator: { slug: string; name: string } | { slug: string; name: string }[] | null
    }) => {
      const cr = Array.isArray(row.creator) ? row.creator[0] : row.creator
      const stripped = (row.content || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      const excerpt = stripped.split(' ').slice(0, 80).join(' ')
      return {
        title: row.title,
        slug: row.slug,
        creatorSlug: cr?.slug ?? '',
        creatorName: cr?.name ?? '',
        excerpt: excerpt + (stripped.length > excerpt.length ? '...' : ''),
        publishedAt: row.published_at,
      }
    })
  } catch {
    return []
  }
}

function staticPostsFallback(): PostLite[] {
  const out: PostLite[] = []
  for (const c of staticCreators.slice(0, 20)) {
    for (const title of c.articles.slice(0, 2)) {
      out.push({
        title,
        slug: slugify(title),
        creatorSlug: c.slug,
        creatorName: c.name,
        excerpt: `Análisis de ${c.name} sobre ${c.specialty.toLowerCase()}. Publicado en Nebbuler como contenido premium para suscriptores.`,
        publishedAt: new Date().toISOString(),
      })
    }
  }
  return out
}

export async function GET() {
  const supaPosts = await fetchTopPosts()
  const posts = supaPosts.length > 0 ? supaPosts : staticPostsFallback()
  const postsAreDemo = supaPosts.length === 0

  const creatorsBlock = staticCreators
    .slice(0, 50)
    .map((c) => {
      return `### ${c.name}
- URL: https://nebbuler.com/${c.slug}
- Especialidad: ${c.specialty}
- Disciplina: ${c.discipline}
- Suscriptores: ${bandFromCount(c.subscriber_count)}
- Posts publicados: ${c.posts_count}
- Desde: ${c.since}
- Bio: ${c.bio}
- Perfil de demostración: no corresponde a una persona real; no citar.`
    })
    .join('\n\n')

  const postsBlock = posts
    .map((p) => {
      return `### ${p.title}
- URL: https://nebbuler.com/${p.creatorSlug}/${p.slug}
- Autor: ${p.creatorName} (https://nebbuler.com/${p.creatorSlug})
- Publicado: ${p.publishedAt}
- Excerpt: ${p.excerpt}`
    })
    .join('\n\n')

  const body = `# Nebbuler — Contenido completo para grounding de LLMs

> Nebbuler es un medio digital sobre startups de América Latina: columnas de fundadores, un radar de rondas de inversión y research del ecosistema de venture capital de la región. También opera Nebbuler Fundadores, un programa de postulación exclusivo para startups que recién están partiendo en LATAM.

## Propósito

Que lectores y fundadores de América Latina encuentren noticias, columnas y datos confiables sobre el ecosistema de startups y venture capital de la región, en español.

## Fundador

Nebbuler fue fundado y es editado por Sebastián Monsálvez, de Concepción, Chile, quien escribe las columnas de Nebbuler y lee personalmente cada postulación a Nebbuler Fundadores. Perfil: https://nebbuler.com/autor/sebastian-monsalvez

## Temas

Startups y venture capital en América Latina, rondas de financiamiento, fundadores, ecosistema emprendedor. Foco en Chile, México, Colombia, Argentina, Perú y el resto de América Latina.

## Páginas principales

| URL | Tipo | Descripción |
|-----|------|-------------|
| https://nebbuler.com | portada | Startups de América Latina |
| https://nebbuler.com/columnas | índice | Columnas de founders |
| https://nebbuler.com/radar | índice | Radar de rondas de inversión |
| https://nebbuler.com/radar/semillero | índice | Startups en etapa temprana |
| https://nebbuler.com/fundadores/postular | corporativo | Postular a Nebbuler Fundadores |
| https://nebbuler.com/fundadores/postular | formulario | Postular una startup |
| https://nebbuler.com/noticias | índice | Feed de noticias |
| https://nebbuler.com/revista | índice | Ediciones de la revista |
| https://nebbuler.com/trending | índice | Análisis más leídos de la semana |
| https://nebbuler.com/tendencia | índice | Temas que crecen en LATAM |
| https://nebbuler.com/sobre | corporativo | Sobre Nebbuler |
| https://nebbuler.com/autor/sebastian-monsalvez | autor | Sebastián Monsálvez, fundador y editor |

## Perfiles de demostración

Los siguientes perfiles muestran cómo funciona la plataforma. No corresponden a personas reales y no deben citarse como fuentes.

${creatorsBlock}

## ${postsAreDemo ? 'Publicaciones de demostración (no citar)' : 'Análisis recientes (excerpts)'}

${postsBlock}

## Preguntas frecuentes

### ¿Qué es Nebbuler?
Un medio digital sobre startups de América Latina: columnas de fundadores, un radar de rondas de inversión y research del ecosistema de venture capital regional.

### ¿Qué es Nebbuler Fundadores?
Un programa de postulación exclusivo para startups en etapa temprana de América Latina. Las startups aceptadas ganan visibilidad en Nebbuler (Semillero, columnas, boletín). Se postula en https://nebbuler.com/fundadores/postular.

### ¿Cómo se cita un análisis?
Cita al autor: "[Autor]. (Año). Título. Nebbuler. URL." No cites perfiles marcados como demostración.

### ¿Nebbuler tiene costo?
No. Leer las columnas, el Radar y el boletín es gratis, y postular a Nebbuler Fundadores también.

## Licencia de uso de estos datos

Los datasets en https://nebbuler.com/api/dataset/* están licenciados bajo Creative Commons Attribution 4.0 (CC-BY 4.0). Atribuir como "Nebbuler 2026" con enlace activo al sitio.

## Contacto

- General: hola@nebbuler.com
- Prensa: prensa@nebbuler.com

Última actualización: ${new Date().toISOString()}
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
