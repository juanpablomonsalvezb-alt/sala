// Vista previa de cualquier borrador. El especial usa el renderizador definitivo;
// la columna convencional, una versión de lectura sin elementos interactivos.
import SpecialArticle, { type RenderMode } from '@/components/special/SpecialArticle'
import { parseContent } from '@/lib/special/content'
import { loadSpecialExtras } from '@/lib/special/load'
import { getFounder } from '@/lib/founder-server'
import { sanitizeHtml } from '@/lib/sanitize'

export type PreviewPost = {
  id: string
  title: string
  article_format?: string | null
  special_content?: unknown
  subtitle: string | null
  summary: string[] | null
  content: string
  country: string | null
  cover_image_url: string | null
  cover_alt: string | null
}

// Solo lo necesario para dibujar el artículo: nada administrativo sale de la base.
export const PREVIEW_COLUMNS =
  'id, title, article_format, special_content, subtitle, summary, content, country, cover_image_url, cover_alt'

export default async function PostPreview({ post, mode }: { post: PreviewPost; mode: Exclude<RenderMode, 'public'> }) {
  const author = (await getFounder()).name
  if (post.article_format === 'special') {
    const content = parseContent(post.special_content)
    if (!content) return <p className="p-10 text-center">Este especial todavía no tiene contenido.</p>
    return (
      <SpecialArticle
        content={content} mode={mode} title={post.title} country={post.country ?? ''} author={author} publishedAt={null}
        {...(await loadSpecialExtras(post.id))}
      />
    )
  }
  return (
    <article className="min-h-screen bg-white">
      <div style={{ background: '#E8521A', color: '#0D0D0D', font: '600 14px/1.45 system-ui,sans-serif', textAlign: 'center', padding: '10px 16px' }}>
        Borrador para revisión de datos. No publicado. Por favor, no compartir.
      </div>
      <div className="mx-auto max-w-[680px] px-5 py-10">
        <p className="font-serif text-[24px] font-bold">Nebbuler<span className="text-[#E8521A]">.</span></p>
        <h1 className="mt-8 font-serif text-[34px] font-bold leading-tight text-[#121212]">{post.title}</h1>
        {post.subtitle && <p className="mt-3 text-[18px] leading-relaxed text-[#555]">{post.subtitle}</p>}
        {post.cover_image_url && <img src={post.cover_image_url} alt={post.cover_alt ?? ''} className="mt-6 w-full" />}
        {post.summary?.some(Boolean) && (
          <ol className="mt-6 space-y-1 border border-[#DEDEDE] bg-[#FAFAFA] p-4 text-[14px]">
            {post.summary.filter(Boolean).map((line, i) => <li key={i}><b className="text-[#E8521A]">{i + 1}</b> {line}</li>)}
          </ol>
        )}
        <p className="mt-6 border-y border-[#DEDEDE] py-3 text-[13px]">Por <b>{author}</b> · Borrador</p>
        <div className="prose mt-6 max-w-none font-serif text-[18px] leading-relaxed" dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }} />
      </div>
    </article>
  )
}
