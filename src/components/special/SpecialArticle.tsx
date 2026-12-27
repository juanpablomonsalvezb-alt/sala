// Único renderizador del especial: vista previa del admin, enlace privado y publicación.
import type { ReactNode } from 'react'
import localFont from 'next/font/local'
import type { Block, BlockData, Comparison, ImageRef, SpecialContent } from '@/lib/special/content'
import { rich } from '@/lib/special/rich'
import { formatDate } from '@/lib/special/format'
import ImageComparison from './ImageComparison'
import PerspectiveGallery from './PerspectiveGallery'
import ShareRow from './ShareRow'
import './special.css'

const lora = localFont({
  src: [
    { path: './fonts/Lora-Regular.ttf', weight: '400' },
    { path: './fonts/Lora-Bold.ttf', weight: '700' },
  ],
  variable: '--nbx-serif',
  display: 'swap',
})

export type RenderMode = 'admin-preview' | 'private-preview' | 'public'

export type PublicSource = { title: string; publisher: string | null; url: string; source_date: string | null; consulted_at: string | null }

export const assetUrl = (ref: ImageRef) => (ref.assetId ? `/especiales/media/${ref.assetId}` : '')
const image = (ref: ImageRef) => ({ src: assetUrl(ref), alt: ref.alt })

const Rich = ({ html, className }: { html: string; className?: string }) => (
  <div className={className} dangerouslySetInnerHTML={{ __html: rich(html) }} />
)

const Kicker = ({ text, onDark }: { text: string; onDark?: boolean }) =>
  text ? <small className={onDark ? 'orange' : 'kicker'}>✦ &nbsp; {text}</small> : null

const Cta = ({ text, target }: { text: string; target: string }) =>
  text && target ? <a href={`#${target}`} className="cta">{text} ↓︎</a> : null

function Figure({ data, label, withHint }: { data: Comparison; label: string; withHint?: boolean }) {
  return (
    <figure>
      <ImageComparison
        before={image(data.before)} after={image(data.after)} beforeLabel={data.beforeLabel} afterLabel={data.afterLabel}
        initial={data.initial} ratio={data.ratio} ariaLabel={`Comparar imágenes · ${label}`}
      />
      {withHint ? (
        <figcaption className="row"><span>{data.caption}</span><span>{data.captionRight}</span></figcaption>
      ) : (
        data.caption && <figcaption>{data.caption}</figcaption>
      )}
    </figure>
  )
}

type HeroContext = { title: string; country: string; author: string; date: string; navText: string }

export function SpecialArticleHero({ id, data, ctx }: { id: string; data: BlockData['hero']; ctx: HeroContext }) {
  const onDark = data.theme === 'dark'
  return (
    <div className={onDark ? 'black' : 'light'} id={id}>
      <div className="wrap">
        <nav>
          <a className="brand" href="#reportaje">Nebbuler<span className="orange">.</span></a>
          <small className="desk">{ctx.navText}</small>
          <span style={{ width: 125 }} />
        </nav>
        <div className="hero">
          <div>
            <small className="orange">✦ &nbsp; {data.kicker}{ctx.country && <> &nbsp; / &nbsp; {ctx.country}</>}</small>
            <h1>{ctx.title.replace(/\.$/, '')}<span className="orange">.</span></h1>
            {data.intro && <p>{data.intro}</p>}
            <div className="by">
              Por <b>{ctx.author}</b> &nbsp; · &nbsp; {ctx.date}
              {data.attribution.split('\n').filter(Boolean).map((line, i) => <span key={i}><br />{line}</span>)}
            </div>
            <Cta text={data.ctaText} target={data.ctaTarget} />
          </div>
          <Figure data={data} label={data.caption.replace(/^\d+\s*\/\s*/, '').trim() || 'portada'} withHint />
        </div>
      </div>
    </div>
  )
}

export const EditorialText = ({ id, data }: { id: string; data: BlockData['text'] }) => (
  <article id={id} className="copy">
    <Kicker text={data.kicker} />
    {data.heading && <h2>{data.heading}</h2>}
    <Rich html={data.body} className={data.dropCap ? 'dropcap' : undefined} />
  </article>
)

export const EditorialQuote = ({ id, data }: { id: string; data: BlockData['quote'] }) => (
  <div id={id} className="copy">
    <figure className={`quote ${data.kind}`}>
      <blockquote><p>{data.text}</p></blockquote>
      <figcaption>
        {data.kind === 'reflexion'
          ? 'Reflexión de Nebbuler'
          : [data.name, data.role, data.attribution].filter(Boolean).join(' · ')}
      </figcaption>
    </figure>
  </div>
)

export const EditorialMetrics = ({ id, data }: { id: string; data: BlockData['stats'] }) => (
  <div id={id} className="copy">
    <div className="stats">
      {data.items.map((s, i) => (
        <div key={i}>
          <strong>{s.value}{s.unit && <span className="unit"> {s.unit}</span>}</strong>
          {s.description}
          <span className="src">{[s.source, s.date && formatDate(s.date)].filter(Boolean).join(' · ')}</span>
        </div>
      ))}
    </div>
  </div>
)

function ComparisonBlock({ id, data }: { id: string; data: BlockData['comparison'] }) {
  const label = data.caption.split('·')[0].trim() || data.heading
  if (data.layout === 'solo') return <div id={id} className="copy"><Figure data={data} label={label} /></div>
  return (
    <div id={id} className="wrap split">
      <div>
        <Kicker text={data.kicker} />
        {data.heading && <h2>{data.heading}</h2>}
        <Rich html={data.body} />
        <Cta text={data.ctaText} target={data.ctaTarget} />
      </div>
      <Figure data={data} label={label} />
    </div>
  )
}

const GalleryBlock = ({ id, data }: { id: string; data: BlockData['gallery'] }) => (
  <div id={id} className={`gallery ${data.theme === 'dark' ? 'black' : 'light'}`}>
    <PerspectiveGallery
      theme={data.theme} credit={data.credit}
      items={data.items.map((it) => ({ label: it.label, caption: it.caption, ...image(it.image) }))}
    >
      {data.theme === 'dark' ? <Kicker text={data.kicker} onDark /> : <Kicker text={data.kicker} />}
      {data.heading && <h2>{data.heading}</h2>}
      {data.body && <p>{data.body}</p>}
    </PerspectiveGallery>
  </div>
)

export const EditorialTable = ({ id, data }: { id: string; data: BlockData['table'] }) => {
  const cells = (line: string) => line.split('|').map((c) => c.trim())
  return (
    <div id={id} className="copy">
      {data.heading && <h2>{data.heading}</h2>}
      <div className="table-scroll">
        <table>
          <thead><tr>{cells(data.columns).map((c, i) => <th key={i} scope="col">{c}</th>)}</tr></thead>
          <tbody>
            {data.rows.split('\n').filter((r) => r.trim()).map((r, i) => (
              <tr key={i}>{cells(r).map((c, j) => <td key={j}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="src">{[data.source && `Fuente: ${data.source}`, data.date && `consultado el ${formatDate(data.date)}`].filter(Boolean).join(' · ')}</p>
    </div>
  )
}

export const EditorialTimeline = ({ id, data }: { id: string; data: BlockData['timeline'] }) => (
  <div id={id} className="wrap">
    {data.heading && <div className="copy"><h2>{data.heading}</h2></div>}
    <div className="timeline">
      {data.items.map((t, i) => (
        <div key={i}>
          <b>{t.date}{t.status === 'proyectado' && ' · Proyectado'}</b>
          <strong>{t.title}</strong>
          <p>{t.description}</p>
          {t.source && <span className="src">{t.source}</span>}
        </div>
      ))}
    </div>
  </div>
)

function renderBlock(b: Block, ctx: HeroContext): ReactNode {
  switch (b.type) {
    case 'hero': return <SpecialArticleHero key={b.id} id={b.id} data={b.data} ctx={ctx} />
    case 'text': return <EditorialText key={b.id} id={b.id} data={b.data} />
    case 'quote': return <EditorialQuote key={b.id} id={b.id} data={b.data} />
    case 'stats': return <EditorialMetrics key={b.id} id={b.id} data={b.data} />
    case 'comparison': return <ComparisonBlock key={b.id} id={b.id} data={b.data} />
    case 'gallery': return <GalleryBlock key={b.id} id={b.id} data={b.data} />
    case 'table': return <EditorialTable key={b.id} id={b.id} data={b.data} />
    case 'timeline': return <EditorialTimeline key={b.id} id={b.id} data={b.data} />
  }
}

export default function SpecialArticle({ content, mode, title, country, author, publishedAt, sources = [], shareUrl }: {
  content: SpecialContent
  mode: RenderMode
  title: string
  country: string
  author: string
  publishedAt: string | null
  sources?: PublicSource[]
  shareUrl?: string
}) {
  const isPublic = mode === 'public'
  const ctx = {
    title, country, author, navText: content.settings.navText,
    date: isPublic && publishedAt ? formatDate(publishedAt) : 'Borrador',
  }
  return (
    <section id="reportaje" className={`nbx ${lora.variable}`} data-mode={mode}>
      {!isPublic && <div className="notice">Borrador para revisión de datos. No publicado. Por favor, no compartir.</div>}
      {content.blocks.map((b) => renderBlock(b, ctx))}
      <div className="wrap foot">
        {content.settings.closing} &nbsp; <a href="#reportaje">Volver al inicio ↑</a>
      </div>
      {isPublic && (
        <div className="wrap after">
          {shareUrl && <ShareRow url={shareUrl} title={title} />}
          {sources.length > 0 && (
            <details>
              <summary>Fuentes ({sources.length})</summary>
              <ol>
                {sources.map((s, i) => (
                  <li key={i}>
                    {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer"><u>{s.title}</u></a> : s.title}
                    {[s.publisher, s.source_date && formatDate(s.source_date), s.consulted_at && `consultado el ${formatDate(s.consulted_at)}`]
                      .filter(Boolean).map((t) => ` · ${t}`).join('')}
                  </li>
                ))}
              </ol>
            </details>
          )}
        </div>
      )}
    </section>
  )
}
