import { safeJsonLd } from "@/lib/rateLimit"
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { coverObjectPosition } from '@/lib/cover-focus'
import { NebbulerWordmark } from '@/components/nebbuler-wordmark'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import type { Creator, Post } from '@/types/database'
import PaywallGate from '@/components/paywall-gate'
import { PostViewTracker } from '@/components/post-view-tracker'
import { ShareBar } from '@/components/share-bar'
import { creators as staticCreators } from '@/data/creators'
import { sanitizeHtml, stripHtml } from '@/lib/sanitize'
import { AlsoReading } from '@/components/also-reading'
import { QuoteHighlighter } from '@/components/quote-highlighter'
import { QuoteSelector } from '@/components/QuoteSelector'
import { postArticleSchema, breadcrumbListSchema } from '@/lib/json-ld'
import { type FounderData, FOUNDER_PATH, FOUNDER_URL, FOUNDER_INITIALS, founderRef } from '@/lib/founder'
import { getFounder } from '@/lib/founder-server'
import SubscribeWidget from '@/components/newsletter/SubscribeWidget'
import PostMentions from '@/components/post-mentions'
import PostSources from '@/components/post-sources'
import SpecialArticle, { type PublicSource } from '@/components/special/SpecialArticle'
import { parseContent } from '@/lib/special/content'
import PostComments from '@/components/comments/post-comments'

// ISR: revalidate each article every 1 hour on-demand
// Note: generateStaticParams removed because route uses cookies() for subscription checks
// Articles are built on-demand by crawlers, ISR keeps them fresh every hour
export const revalidate = 3600

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** Estima minutos de lectura basado en el contenido */
function estimateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).length
  return Math.max(1, Math.round(words / 200))
}

/**
 * Extrae las primeras ~300 palabras del HTML para el preview del paywall.
 * Strippea tags HTML completamente para garantizar que no se filtra contenido oculto
 * ni se renderiza HTML potencialmente malicioso.
 */
function extractPreview(content: string, wordCount = 300): string {
  const cleaned = stripHtml(content)
  const words = cleaned.split(/\s+/).filter(Boolean)
  if (words.length <= wordCount) return cleaned
  return words.slice(0, wordCount).join(' ') + '…'
}

// ─── Fallback estático desde creators.ts ─────────────────────────────────────

const MONTH_MAP: Record<string, string> = {
  enero: '01', febrero: '02', marzo: '03', abril: '04',
  mayo: '05', junio: '06', julio: '07', agosto: '08',
  septiembre: '09', octubre: '10', noviembre: '11', diciembre: '12',
}
function sinceToISO(since: string): string {
  const [mes, anio] = since.toLowerCase().split(' ')
  return `${anio}-${MONTH_MAP[mes] ?? '01'}-01T00:00:00Z`
}
const PUBLICATION_NAMES: Record<string, string> = {
  'rodrigo-fuentes-marin':    'Política Monetaria',
  'carolina-vega-toro':       'Mercado & Capital',
  'matias-cornejo-silva':     'Tributario Chile',
  'andrea-poblete-rios':      'Salud Pública',
  'ignacio-leal-espinoza':    'Sistema Político',
  'francisca-araya-medina':   'Ciudad & Territorio',
  'pablo-herrera-zuniga':     'Laboral al Día',
  'valentina-soto-burgos':    'Metabolismo & Nutrición',
  'sebastian-miranda-lagos':  'Infraestructura',
  'catalina-rojas-henriquez': 'Historia Económica',
  'alejandro-vasquez-mora':   'IA & Estrategia Tech',
}

function slugify(text: string): string {
  return text.toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
}

function findStaticPost(
  creatorSlug: string,
  postSlug: string
): { creator: Creator; post: Post } | null {
  const found = staticCreators.find((c) => c.slug === creatorSlug)
  if (!found) return null

  const creator: Creator = {
    id: `mock-${creatorSlug}`,
    user_id: `mock-user-${creatorSlug}`,
    name: found.name,
    slug: found.slug,
    specialty: found.specialty,
    bio: found.bio,
    bio_long: found.bio,
    linkedin_url: null,
    price_clp: found.price_clp,
    plan: found.plan,
    publish_frequency: found.plan === 'pro' ? 'Publica dos veces por semana' : 'Publica semanalmente',
    created_at: sinceToISO(found.since),
    subscriber_count: found.subscriber_count,
    stripe_account_id: null,
    verified: found.verified,
    publication_name: PUBLICATION_NAMES[found.slug] ?? found.name,
    pull_quote: null,
    cover_image_url: null,
  }

  const baseDate = new Date(sinceToISO(found.since))
  for (let i = 0; i < found.articles.length; i++) {
    const title = found.articles[i]
    const generatedSlug = slugify(title)
    // Match exacto — sin truncado (cerraba bypass del paywall)
    if (generatedSlug === postSlug) {
      const pub = new Date(baseDate)
      pub.setDate(pub.getDate() + i * 14 + 7)
      const post: Post = {
        id: `mock-${creatorSlug}-${i}`,
        creator_id: `mock-${creatorSlug}`,
        title,
        excerpt: `Análisis en profundidad por ${found.name}.`,
        content: `## ${title}\n\nEste artículo es parte de la publicación **${PUBLICATION_NAMES[found.slug] ?? found.name}** por ${found.name}.\n\n${found.bio}\n\n---\n\n*Suscríbete para leer el análisis completo y todos los artículos exclusivos.*`,
        is_free: false,
        published_at: pub.toISOString(),
        created_at: pub.toISOString(),
        read_time_minutes: 6 + i * 2,
        slug: generatedSlug,
      }
      return { creator, post }
    }
  }
  return null
}

// ─── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ creator: string; post: string }>
}): Promise<Metadata> {
  const { creator: creatorSlug, post: postSlug } = await params

  let post: Post | null = null
  let creator: Creator | null = null

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient()
      const { data: creatorData } = await supabase
        .from('sala_creators')
        .select('*')
        .eq('slug', creatorSlug)
        .single()
      creator = creatorData

      if (creator != null) {
        const creatorId = (creator as Creator).id
        const { data: postData } = await supabase
          .from('sala_posts')
          .select('*')
          .eq('creator_id', creatorId)
          .eq('slug', postSlug)
          .single()
        post = postData
      }
    } catch {
      // silencioso
    }
  }

  // Fallback estático — usa creators.ts para generar metadata cuando Supabase no encuentra el post
  if (!post) {
    const staticResult = findStaticPost(creatorSlug, postSlug)
    if (staticResult) {
      post = staticResult.post
      creator = staticResult.creator
    }
  }

  if (!post || !creator) {
    return { title: 'Artículo no encontrado' }
  }

  // Lo que publican las cuentas oficiales lo escribe el fundador: firma con su nombre.
  const FOUNDER = await getFounder()
  const official = isOfficialCreator(creator)
  const metaAuthor = official ? FOUNDER.name : creator.name

  // La meta descripción (pensada para SEO) manda sobre el excerpt (pensado
  // para pantalla) cuando existe.
  const seoDescription = post.meta_description ?? post.excerpt ?? undefined

  return {
    title: `${post.title} — ${metaAuthor}`,
    description: seoDescription,
    keywords: post.tags && post.tags.length > 0 ? post.tags : undefined,
    alternates: {
      canonical: `https://nebbuler.com/${creator.slug}/${post.slug}`,
    },
    openGraph: {
      title: `${post.title} — ${metaAuthor}`,
      description: seoDescription,
      url: `https://nebbuler.com/${creator.slug}/${post.slug}`,
      type: 'article',
      siteName: 'Nebbuler',
      publishedTime: post.published_at ?? undefined,
      authors: [official ? FOUNDER_URL : `https://nebbuler.com/${creator.slug}`],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${post.title} — ${metaAuthor}`,
      description: seoDescription,
    },
  }
}

// sala_creators.is_official no está en el tipo Creator, pero llega con select('*').
function isOfficialCreator(creator: Creator): boolean {
  return (creator as Creator & { is_official?: boolean }).is_official === true
}

type PostAuthor = { name: string; href: string; role: string; bio: string; initials: string; isFounder: boolean }

function postAuthor(creator: Creator, FOUNDER: FounderData): PostAuthor {
  return isOfficialCreator(creator)
    ? { name: FOUNDER.name, href: FOUNDER_PATH, role: FOUNDER.role, bio: FOUNDER.shortBio, initials: FOUNDER_INITIALS, isFounder: true }
    : { name: creator.name, href: `/${creator.slug}`, role: 'Analista, Mercados Tech LatAm', bio: creator.bio, initials: creator.name.charAt(0), isFounder: false }
}

// ─── Componentes ──────────────────────────────────────────────────────────────

function Nav({ creatorSlug, creatorName }: { creatorSlug: string; creatorName: string }) {
  return (
    <header>
      <div className="border-b border-[#DEDEDE] py-4 px-6">
        <div className="max-w-5xl mx-auto flex flex-col items-center gap-3">
          <Link href="/" className="flex items-center">
            <NebbulerWordmark size={28} />
          </Link>
          <hr className="nyt-rule w-full" />
          <nav className="flex items-center gap-1 text-[12px] font-sans text-[#666666]">
            {[
              { label: 'Radar', href: '/radar' },
              { label: 'Columnas', href: '/columnas' },
              { label: 'Servicios', href: '/servicios' },
              { label: 'Recibir noticias', href: '/#newsletter' },
            ].map((item, i) => (
              <span key={item.label} className="flex items-center gap-1">
                {i > 0 && <span className="text-[#DEDEDE]">·</span>}
                <Link
                  href={item.href}
                  className="hover:text-[#121212] transition-colors duration-150"
                >
                  {item.label}
                </Link>
              </span>
            ))}
          </nav>
        </div>
      </div>
    </header>
  )
}

function CreatorSidebar({ creator, author }: { creator: Creator; author: PostAuthor }) {
  return (
    <aside className="hidden lg:block w-[240px] flex-shrink-0">
      <div className="sticky top-8 border border-[#DEDEDE] p-5">
        <div
          className="w-14 h-14 bg-[#F7F7F7] border border-[#DEDEDE] flex items-center justify-center mb-4"
          aria-hidden="true"
        >
          <span className="font-serif text-[20px] font-bold text-[#121212]">
            {author.initials}
          </span>
        </div>
        <h3
          className="font-serif text-[16px] font-bold text-[#121212] mb-1 leading-tight"
          style={{ letterSpacing: '-0.01em' }}
        >
          <Link href={author.href} className="hover:underline underline-offset-2">{author.name}</Link>
        </h3>
        <span
          className="font-sans text-[10px] font-semibold uppercase tracking-widest mb-3 block"
          style={{ color: '#FF4F00' }}
        >
          {author.isFounder ? author.role : creator.specialty}
        </span>
        <p className="font-sans text-[12px] text-[#666666] leading-relaxed mb-4">
          {author.bio}
        </p>
        <hr className="nyt-rule mb-4" />
        <p className="font-sans text-[12px] text-[#666666] leading-relaxed mb-4">
          Las noticias de startups LATAM llegan a tu correo cada semana.
        </p>
        <Link
          href="/#newsletter"
          className="font-sans text-[12px] font-medium px-4 py-2.5 bg-[#121212] text-white hover:bg-[#333] transition-colors duration-150 block text-center"
        >
          Recibir noticias
        </Link>
      </div>
    </aside>
  )
}

async function signRevistaPdf(path: string): Promise<string | null> {
  try {
    const service = createServiceClient()
    const { data, error } = await service.storage
      .from('revistas')
      // 6 h: la página es dinámica (se firma en cada request), pero una
      // revista se lee de a ratos y no queremos cortar a nadie a mitad.
      .createSignedUrl(path, 6 * 60 * 60)
    if (error || !data) {
      console.error('[revista] no se pudo firmar el PDF:', error)
      return null
    }
    return data.signedUrl
  } catch (err) {
    console.error('[revista] error firmando el PDF:', err)
    return null
  }
}

function RevistaReader({ url, name }: { url: string; name: string | null }) {
  return (
    <figure className="mb-10">
      <div className="border border-[#DEDEDE] bg-[#FAFAFA]">
        <object data={url} type="application/pdf" className="block w-full h-[80vh]">
          {/* Fallback: navegadores (sobre todo móviles) que no incrustan PDF */}
          <div className="p-10 text-center">
            <p className="font-sans text-[14px] text-[#666666] mb-4">
              Tu navegador no puede mostrar el PDF acá.
            </p>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-[13px] font-semibold text-[#FF4F00] underline"
            >
              Abrir la edición en una pestaña nueva →
            </a>
          </div>
        </object>
      </div>
      <figcaption className="mt-3 flex items-center justify-between flex-wrap gap-2">
        <span className="font-sans text-[12px] text-[#666666]">
          Edición completa en PDF
        </span>
        <a
          href={url}
          download={name ?? 'revista-nebbuler.pdf'}
          className="font-sans text-[12px] font-semibold text-[#121212] underline underline-offset-2 hover:text-[#FF4F00]"
        >
          Descargar PDF
        </a>
      </figcaption>
    </figure>
  )
}

function ArticleContent({
  post,
  creator,
  isSubscribed,
  isAuthenticated,
}: {
  post: Post
  creator: Creator
  isSubscribed: boolean
  isAuthenticated: boolean
}) {
  const showPaywall = !post.is_free && !isSubscribed
  // Preview de paywall: solo texto plano (stripHtml).
  // Post completo: HTML sanitizado server-side.
  const safeHtml = showPaywall
    ? `<p>${extractPreview(post.content).replace(/</g, '&lt;')}</p>`
    : sanitizeHtml(post.content)

  return (
    <div>
      <div
        data-quote-root
        className="prose prose-lg max-w-none
          prose-headings:font-serif prose-headings:text-[#121212] prose-headings:tracking-tight
          prose-h2:text-[24px] prose-h2:mt-10 prose-h2:mb-4
          prose-h3:text-[20px] prose-h3:mt-8 prose-h3:mb-3
          prose-p:text-[18px] prose-p:leading-[1.8] prose-p:text-[#121212] prose-p:mb-6
          prose-strong:font-bold prose-strong:text-[#121212]
          prose-em:italic
          prose-a:text-[#FF4F00] prose-a:underline hover:prose-a:text-[#D43D00]
          prose-blockquote:border-l-[3px] prose-blockquote:border-[#FF4F00] prose-blockquote:pl-6
          prose-blockquote:font-serif prose-blockquote:italic prose-blockquote:text-[#121212]
          prose-ul:list-disc prose-ul:pl-6 prose-ol:list-decimal prose-ol:pl-6
          prose-li:text-[18px] prose-li:leading-[1.8] prose-li:text-[#121212]
          prose-img:w-full prose-img:my-8
          prose-hr:border-[#DEDEDE]"
        style={{ fontFamily: 'var(--font-sans), sans-serif' }}
        dangerouslySetInnerHTML={{ __html: safeHtml }}
      />
      {showPaywall && (
        <PaywallGate
          creatorName={creator.name}
          creatorSlug={creator.slug}
          price_clp={creator.price_clp}
          isAuthenticated={isAuthenticated}
          isSubscribed={isSubscribed}
          postCount={undefined}
          postSlug={post.slug}
        />
      )}
    </div>
  )
}

function Footer() {
  return (
    <footer className="border-t border-[#DEDEDE] py-8 px-6 mt-16">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-[#666666]">
          NEBBULER · CHILE · 2026
        </span>
        <a
          href="mailto:hello@nebbuler.com"
          className="font-sans text-[12px] text-[#666666] hover:text-[#121212] transition-colors duration-150"
        >
          hello@nebbuler.com
        </a>
      </div>
    </footer>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function PostPage({
  params,
}: {
  params: Promise<{ creator: string; post: string }>
}) {
  const { creator: creatorSlug, post: postSlug } = await params

  let creator: Creator | null = null
  let post: Post | null = null
  let isSubscribed = false
  let isAuthenticated = false

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient()

      // Obtener creator — sin notFound() dentro del try
      const { data: creatorData } = await supabase
        .from('sala_creators')
        .select('*')
        .eq('slug', creatorSlug)
        .maybeSingle()

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      creator = (creatorData as any) ?? null

      if (creator) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const creatorId = (creator as any).id
        const { data: postData } = await supabase
          .from('sala_posts')
          .select('*')
          .eq('creator_id', creatorId)
          .eq('slug', postSlug)
          .not('published_at', 'is', null)
          .maybeSingle()

        post = postData ?? null

        if (post) {
          const { data: { user } } = await supabase.auth.getUser()
          if (user) {
            isAuthenticated = true
            const { isReaderSubscribed } = await import('@/lib/subscription')
            isSubscribed = await isReaderSubscribed(supabase, user.id, creatorId)
          }
        }
      }
    } catch (err) {
      console.error('[post page] supabase error:', err instanceof Error ? err.message : err)
    }
  }

  // Fallback estático
  if (!creator || !post) {
    console.log(`[post page] fallback static — creatorSlug=${creatorSlug} postSlug=${postSlug} hasCreator=${!!creator} hasPost=${!!post}`)
    const staticResult = findStaticPost(creatorSlug, postSlug)
    if (staticResult) {
      creator = staticResult.creator
      post = { ...staticResult.post, is_free: false }
      console.log(`[post page] static found — post.id=${post.id}`)
    }
  }

  if (!creator || !post) {
    console.log(`[post page] notFound — creator=${!!creator} post=${!!post}`)
    notFound()
  }

  const readTime = post.read_time_minutes > 0
    ? post.read_time_minutes
    : estimateReadTime(post.content)

  const FOUNDER = await getFounder()
  const author = postAuthor(creator, FOUNDER)
  const isOpinion = post.column_kind === 'opinion'

  // JSON-LD enriquecido para AEO (citación por IA)
  const jsonLd = postArticleSchema({
    title: post.title,
    slug: post.slug,
    creatorSlug: creator.slug,
    creatorName: author.name,
    author: author.isFounder ? founderRef() : undefined,
    isOpinion: isOpinion,
    createdAt: post.published_at ?? post.created_at,
    description:
      post.meta_description ?? post.excerpt ?? `Análisis de ${creator.specialty.toLowerCase()} por ${creator.name} en Nebbuler.`,
    keywords:
      post.tags && post.tags.length > 0
        ? post.tags
        : creator.specialty.split(/[,·&]/).map((s) => s.trim()).filter(Boolean),
  })

  // Especial Nebbuler: mismo renderizador que las vistas previas, sin muro de pago ni comentarios.
  const specialRow = post as unknown as { article_format?: string; special_content?: unknown; country?: string | null }
  const special = specialRow.article_format === 'special' ? parseContent(specialRow.special_content) : null
  if (special && post.published_at) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: sources } = await ((await createClient()) as any)
      .from('sala_post_sources')
      .select('title, publisher, url, source_date, consulted_at')
      .eq('post_id', post.id)
      .eq('is_public', true)
      .order('position', { ascending: true })
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
        <PostViewTracker postId={post.id} />
        <SpecialArticle
          content={special} mode="public" title={post.title} country={specialRow.country ?? ''} author={author.name}
          publishedAt={post.published_at} sources={(sources ?? []) as PublicSource[]}
          shareUrl={`https://nebbuler.com/${creator.slug}/${post.slug}`}
        />
      </>
    )
  }

  const showQuoteHighlighter = post.is_free || isSubscribed

  // La edición en PDF vive en un bucket privado. Firmamos un acceso temporal
  // solo para quien tiene derecho a leerla — si está detrás del paywall y el
  // lector no está suscrito, la URL ni siquiera llega al HTML.
  const revistaPdfUrl =
    post.post_type === 'revista' && post.revista_pdf_path && (post.is_free || isSubscribed)
      ? await signRevistaPdf(post.revista_pdf_path)
      : null

  // Bajada y resumen en 3 líneas (columnas completas). Las columnas antiguas
  // no los tienen y se muestran igual que antes.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawPost = post as any
  const postSubtitle: string | null = rawPost.subtitle?.trim() || null
  const summaryLines: string[] = Array.isArray(rawPost.summary)
    ? rawPost.summary.map((l: unknown) => String(l ?? '').trim()).filter(Boolean)
    : []
  const postSummary: string[] | null = summaryLines.length > 0 ? summaryLines : null

  const breadcrumbsJsonLd = breadcrumbListSchema([
    { name: 'Nebbuler', url: 'https://nebbuler.com' },
    { name: 'Columnas', url: 'https://nebbuler.com/columnas' },
    { name: author.name, url: `https://nebbuler.com${author.href}` },
    { name: post.title, url: `https://nebbuler.com/${creator.slug}/${post.slug}` },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbsJsonLd) }}
      />
      <PostViewTracker postId={post.id} />
      <Nav creatorSlug={creator.slug} creatorName={creator.name} />

      <main className="px-6 py-10">
        <div className="max-w-5xl mx-auto flex gap-12 items-start">
          {/* Columna principal */}
          <div className="flex-1 min-w-0">
            {post.cover_image_url && (
              <div className="relative w-full aspect-[16/9] mb-8 overflow-hidden">
                <Image
                  src={post.cover_image_url}
                  alt={post.title}
                  fill
                  className="object-cover"
                  style={coverObjectPosition(post.cover_focus_x, post.cover_focus_y)}
                  sizes="(max-width: 1024px) 100vw, 680px"
                  priority
                />
              </div>
            )}
            <header className="mb-8">
              <span
                className="font-sans text-[11px] font-semibold uppercase tracking-widest mb-4 block"
                style={{ color: '#FF4F00' }}
              >
                {isOpinion ? (
                  <>
                    <span className="bg-[#FF4F00] text-white px-2 py-1 mr-2 tracking-[0.2em]">Opinión</span>
                    {author.name}
                  </>
                ) : (
                  creator.specialty
                )}
              </span>
              <hr className="nyt-rule mb-5" />
              <h1
                className="font-serif text-[#121212] mb-5 leading-[1.05]"
                style={{
                  fontSize: 'clamp(2rem, 4vw, 3rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.01em',
                }}
              >
                {post.title}
              </h1>
              {postSubtitle && (
                <p className="font-serif text-[1.2rem] leading-snug text-[#444444] mb-5">{postSubtitle}</p>
              )}
              {postSummary && (
                <aside
                  aria-label="Resumen en 3 líneas"
                  className="mb-5 border border-[#DEDEDE] bg-[#FAFAFA] px-5 py-4"
                >
                  <ol className="font-sans text-[14px] leading-relaxed text-[#121212] space-y-1.5 list-none p-0 m-0">
                    {postSummary.map((line, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="text-[#FF4F00] font-semibold [font-variant-numeric:tabular-nums]">{i + 1}</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ol>
                </aside>
              )}
              {/* El excerpt es siempre los primeros 200 caracteres del cuerpo
                  (ver _actions.ts) — mostrarlo acá como bajada repetía
                  textual el arranque del artículo. Se sigue usando en
                  tarjetas, meta/OG y ShareBar, donde no queda duplicado. */}
              <hr className="nyt-rule mb-4" />
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <span className="font-sans text-[13px] text-[#121212]">
                    Por{' '}
                    <Link
                      href={author.href}
                      rel={author.isFounder ? 'author' : undefined}
                      className="font-semibold hover:underline underline-offset-2"
                    >
                      {author.name}
                    </Link>
                    <span className="text-[#767676]"> — {author.role}</span>
                  </span>
                  {post.published_at && (
                    <>
                      <span className="text-[#DEDEDE]">·</span>
                      <time className="font-sans text-[13px] text-[#666666]">
                        {formatDate(post.published_at)}
                      </time>
                    </>
                  )}
                </div>
                <span className="font-sans text-[12px] text-[#666666]">
                  {readTime} minutos de lectura
                </span>
              </div>
              <hr className="nyt-rule mt-4" />
            </header>

            {/* Cuerpo del artículo */}
            {revistaPdfUrl && (
              <RevistaReader url={revistaPdfUrl} name={post.revista_pdf_name ?? null} />
            )}

            <div style={{ maxWidth: '680px' }}>
              <ArticleContent
                post={post}
                creator={creator}
                isSubscribed={isSubscribed}
                isAuthenticated={isAuthenticated}
              />
            </div>

            {(post.category || post.sector || (post.tags && post.tags.length > 0)) && (
              <div className="max-w-[680px] mt-8 pt-6 border-t border-[#DEDEDE] flex flex-wrap items-center gap-2">
                {post.category && (
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-white bg-[#121212] px-2.5 py-1">
                    {post.category}
                  </span>
                )}
                {post.sector && (
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[#121212] border border-[#121212] px-2.5 py-1">
                    {post.sector}
                  </span>
                )}
                {post.tags?.map((tag) => (
                  <span
                    key={tag}
                    className="font-sans text-[11.5px] text-[#666666] bg-[#F3F1EC] px-2.5 py-1"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Share bar — visible siempre en artículos libres, solo antes del paywall en los de pago */}
            {(post.is_free || isSubscribed) && (
              <div className="max-w-[680px]">
                <ShareBar
                  url={`https://nebbuler.com/${creator.slug}/${post.slug}`}
                  title={post.title}
                  authorName={author.name}
                  excerpt={post.excerpt}
                />
              </div>
            )}

            {/* Sobre el autor — solo columnas del fundador */}
            {author.isFounder && (
              <aside
                aria-label="Sobre el autor"
                className="mt-10 max-w-[680px] bg-white border border-[#DEDEDE] border-t-[3px] border-t-[#121212] p-6 flex gap-5 items-start"
              >
                <div
                  aria-hidden="true"
                  className="w-16 h-20 shrink-0 bg-[#E8E4DE] border border-[#DEDEDE] flex items-center justify-center font-serif font-bold text-[20px] text-[#121212]/70 overflow-hidden relative"
                >
                  {FOUNDER.photo ? (
                    <Image src={FOUNDER.photo} alt="" fill className="object-cover" sizes="64px" />
                  ) : (
                    FOUNDER_INITIALS
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-sans text-[11px] font-bold uppercase tracking-[0.12em] text-[#666666] mb-1.5">
                    Sobre el autor
                  </p>
                  <p className="font-serif font-bold text-[18px] text-[#121212] mb-1.5">{FOUNDER.name}</p>
                  <p className="font-sans text-[14px] text-[#333] leading-relaxed mb-3">{FOUNDER.shortBio}</p>
                  <Link
                    href={FOUNDER_PATH}
                    rel="author"
                    className="font-sans text-[13px] font-semibold text-[#121212] hover:text-[#D43D00]"
                  >
                    Más columnas suyas →
                  </Link>
                </div>
              </aside>
            )}

            {/* CTA inferior (solo si está bloqueado) */}
            {!post.is_free && !isSubscribed && (
              <div className="mt-10 max-w-[680px]">
                <hr className="nyt-rule mb-6" />
                <p className="font-sans text-[13px] text-[#666666] mb-4">
                  ¿Te resultó útil el análisis?{' '}
                  <Link
                    href={`/${creator.slug}`}
                    className="font-semibold text-[#121212] hover:underline"
                  >
                    Ver todas las publicaciones de {creator.name} →
                  </Link>
                </p>
              </div>
            )}

            <PostSources postId={post.id} />
            <PostMentions postId={post.id} />

            {(post.is_free || isSubscribed) && (
              <PostComments postId={post.id} path={`/${creator.slug}/${post.slug}`} />
            )}

            {/* Recomendaciones "También leen" */}
            <div className="max-w-[680px]">
              <AlsoReading currentSlug={creator.slug} />
            </div>

            {/* Newsletter — captura después de leer */}
            <div className="max-w-[680px] mt-12">
              <SubscribeWidget
                title={`¿Te gustó este análisis?`}
                description="Recibe los mejores artículos de nuestros creadores cada semana. Gratis."
                ctaLabel="Suscribirme al boletín"
              />
            </div>
          </div>

          {/* Sidebar */}
          <CreatorSidebar creator={creator} author={author} />
        </div>
      </main>

      {/* Quote Highlighter — island client, solo en posts accesibles */}
      {showQuoteHighlighter && (
        <QuoteHighlighter authorName={author.name} />
      )}

      {/* Quote-as-Image Viral Engine — solo en posts accesibles */}
      {showQuoteHighlighter && (
        <QuoteSelector
          authorName={author.name}
          authorUsername={creator.slug}
          creatorId={creator.id}
          postId={post.id}
          postUrl={`https://nebbuler.com/${creator.slug}/${post.slug}`}
          rootSelector="[data-quote-root]"
        />
      )}

      <Footer />
    </>
  )
}
