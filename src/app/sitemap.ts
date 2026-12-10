import type { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'
import { getSemilleroProjects } from '@/lib/semillero'
import { creators as staticCreators } from '@/data/creators'
import partidosData from '@/data/mundial-partidos.json'

export const revalidate = 3600

const BASE = 'https://nebbuler.com'

const MONTH_MAP: Record<string, string> = {
  enero: '01', febrero: '02', marzo: '03', abril: '04',
  mayo: '05', junio: '06', julio: '07', agosto: '08',
  septiembre: '09', octubre: '10', noviembre: '11', diciembre: '12',
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
}

// Fallback: usa los static creators de creators.ts cuando Supabase no devuelve perfiles
function getStaticSitemapEntries(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = []

  for (const c of staticCreators) {
    const [mes, anio] = c.since.toLowerCase().split(' ')
    const baseDate = new Date(`${anio}-${MONTH_MAP[mes] ?? '01'}-01T00:00:00Z`)

    entries.push({
      url: `${BASE}/${c.slug}`,
      lastModified: baseDate,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })

    c.articles.forEach((title, i) => {
      const pub = new Date(baseDate)
      pub.setDate(pub.getDate() + i * 14 + 7)
      entries.push({
        url: `${BASE}/${c.slug}/${slugify(title)}`,
        lastModified: pub,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })
    })
  }

  return entries
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const semilleroRoutes: MetadataRoute.Sitemap = (await getSemilleroProjects()).map((p) => ({
    url: `https://nebbuler.com/radar/semillero/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))
  let dbEntries: MetadataRoute.Sitemap = []
  let trendingRoutes: MetadataRoute.Sitemap = []
  const supabase = await createClient()

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: posts } = await (supabase as any)
      .from('sala_posts')
      .select('slug, published_at, created_at, sala_creators!inner(slug, plan)')
      .not('published_at', 'is', null)
      .order('published_at', { ascending: false })

    const { data: creators } = await supabase
      .from('sala_creators')
      .select('slug, created_at')
      .in('plan', ['creator', 'pro'])

    dbEntries = (creators ?? []).map((c: { slug: string; created_at: string }) => ({
      url: `${BASE}/${c.slug}`,
      lastModified: new Date(c.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))

    const dbPosts = (posts ?? [])
      .filter((p: { slug: string; sala_creators: { plan: string } }) =>
        p.slug && ['creator', 'pro'].includes(p.sala_creators?.plan)
      )
      .map((p: { slug: string; published_at: string; created_at: string; sala_creators: { slug: string } }) => ({
        url: `${BASE}/${p.sala_creators.slug}/${p.slug}`,
        lastModified: new Date(p.published_at ?? p.created_at),
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      }))

    dbEntries = [...dbEntries, ...dbPosts]

    // Trending pages
    const { data: trendingPages } = await supabase
      .from('generated_pages')
      .select('keyword, created_at, status')
      .eq('status', 'draft')
      .order('created_at', { ascending: false })

    trendingRoutes = (trendingPages ?? []).map((page: { keyword: string; created_at: string }) => ({
      url: `${BASE}/tendencia/${encodeURIComponent(page.keyword.toLowerCase().replace(/\s+/g, '-'))}`,
      lastModified: new Date(page.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    }))
  } catch {
    // Supabase no responde — usaremos solo static
  }

  // Si Supabase no devolvió perfiles, usamos los static (creators.ts)
  // De lo contrario priorizamos DB sobre static, pero unimos para que ambos aparezcan
  const sitemapUrls = new Set(dbEntries.map((e) => e.url))
  const staticEntries = getStaticSitemapEntries().filter((e) => !sitemapUrls.has(e.url))

  // 104 páginas de partido Mundial 2026
  const mundialPartidoRoutes: MetadataRoute.Sitemap = (partidosData as { slug: string; fecha: string }[]).map((p) => ({
    url: `${BASE}/mundial/partido/${p.slug}`,
    lastModified: new Date(p.fecha),
    changeFrequency: 'weekly' as const,
    priority: 0.85,
  }))

  return [
    { url: BASE, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${BASE}/columnas`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.95 },
    { url: `${BASE}/radar`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.95 },
    { url: `${BASE}/radar/semillero`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.85 },
    { url: `${BASE}/glosario`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/fundadores/postular`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/servicios`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/radar-report`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE}/noticias`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE}/revista`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE}/roadmap`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/changelog`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.7 },
    { url: `${BASE}/tendencia`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE}/prensa`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE}/autor/sebastian-monsalvez`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE}/precios`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/terminos`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.2 },
    { url: `${BASE}/privacidad`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.2 },
    { url: `${BASE}/mundial/estadisticas`, lastModified: new Date(), changeFrequency: 'hourly' as const, priority: 0.95 },
    { url: `${BASE}/mundial/entradas`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 },
    ...trendingRoutes,
    ...semilleroRoutes,
    ...mundialPartidoRoutes,
    ...dbEntries,
    ...staticEntries,
  ]
}
