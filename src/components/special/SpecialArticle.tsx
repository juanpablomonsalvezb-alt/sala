// Único renderizador del especial: vista previa del admin, enlace privado y publicación.
import { Fragment, type ReactNode } from 'react'
import localFont from 'next/font/local'
import type { Block, BlockData, Comparison, ImageRef, SpecialContent } from '@/lib/special/content'
import { rich } from '@/lib/special/rich'
import { formatDate } from '@/lib/special/format'
import type { ImageSizes, PublicSource } from '@/lib/special/load'
import ImageComparison from './ImageComparison'
import PerspectiveGallery from './PerspectiveGallery'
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

export const assetUrl = (ref: ImageRef) => (ref.assetId ? `/especiales/media/${ref.assetId}` : '')
const image = (ref: ImageRef) => ({ src: assetUrl(ref), alt: ref.alt })

const Rich = ({ html, className }: { html: string; className?: string }) => (
  <div className={className} dangerouslySetInnerHTML={{ __html: rich(html) }} />
)

const Kicker = ({ text, onDark }: { text: string; onDark?: boolean }) =>
  text ? <small className={onDark ? 'orange' : 'kicker'}>✦ &nbsp; {text}</small> : null

const Cta = ({ text, target }: { text: string; target: string }) =>
  text && target ? <a href={`#${target}`} className="cta">{text} ↓︎</a> : null

function Figure({ data, label, withHint, priority }: { data: Comparison; label: string; withHint?: boolean; priority?: boolean }) {
  return (
    <figure>
      <ImageComparison
        before={image(data.before)} after={image(data.after)} beforeLabel={data.beforeLabel} afterLabel={data.afterLabel}
        initial={data.initial} ratio={data.ratio} ariaLabel={`Comparar imágenes · ${label}`} priority={priority}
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
          <Figure data={data} label={data.caption.replace(/^\d+\s*\/\s*/, '').trim() || 'portada'} withHint priority />
        </div>
      </div>
    </div>
  )
}

// `cont`: el bloque sigue dentro de la misma sección que el anterior, sin abrir un espacio nuevo.
type BlockProps<K extends keyof BlockData> = { id: string; data: BlockData[K]; cont?: boolean }
const copy = (cont?: boolean, extra = '') => `copy${cont ? ' cont' : ''}${extra}`

export const EditorialText = ({ id, data, cont }: BlockProps<'text'>) => (
  <article id={id} className={copy(cont, data.highlight ? ' final' : '')}>
    <Kicker text={data.kicker} />
    {data.heading && <h2>{data.heading}</h2>}
    <Rich html={data.body} className={data.dropCap ? 'dropcap' : undefined} />
  </article>
)

export const EditorialQuote = ({ id, data }: { id: string; data: BlockData['quote'] }) => data.kind === 'destacada' ? (
  <div id={id} className={copy(true)}>
    <blockquote className="destacada">
      {data.text}
      <cite>{[data.name, data.role, data.attribution].filter(Boolean).join(' · ')}</cite>
    </blockquote>
  </div>
) : (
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

export const EditorialMetrics = ({ id, data }: { id: string; data: BlockData['stats'] }) => data.variant === 'panel' ? (
  <section id={id} className="panel nums">
    {data.kicker && <small>{data.kicker}</small>}
    <div className="puntos">
      {data.items.map((s, i) => <div key={i}><strong>{[s.value, s.unit].filter(Boolean).join(' ')}</strong>{s.description}</div>)}
    </div>
    {data.note && <aside>{data.note}</aside>}
  </section>
) : (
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

const GalleryBlock = ({ id, data, sizes }: { id: string; data: BlockData['gallery']; sizes: ImageSizes }) => (
  <div id={id} className={`gallery ${data.theme === 'dark' ? 'black' : 'light'}`}>
    <PerspectiveGallery
      theme={data.theme} credit={data.credit}
      items={data.items.map((it) => ({ label: it.label, caption: it.caption, ...image(it.image), ...sizes[it.image.assetId] }))}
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

export const EditorialTimeline = ({ id, data }: { id: string; data: BlockData['timeline'] }) => data.variant === 'panel' ? (
  <section id={id} className="panel">
    {data.kicker && <small>{data.kicker}</small>}
    {data.heading && <h2>{data.heading}</h2>}
    <div className="puntos">
      {data.items.map((t, i) => (
        <div key={i}><b>{[t.date, t.title, t.status === 'proyectado' && 'Proyectado'].filter(Boolean).join(' · ')}</b>{t.description}</div>
      ))}
    </div>
  </section>
) : (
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

export const EditorialChart = ({ id, data }: { id: string; data: BlockData['chart'] }) => (
  <section id={id} className="panel">
    {data.kicker && <small>{data.kicker}</small>}
    {data.heading && <h2>{data.heading}</h2>}
    <div className="bars">
      {data.items.map((x, i) => (
        <Fragment key={i}>
          <span>{x.label}</span>
          <div aria-hidden="true"><i className={x.highlight ? 'new' : undefined} style={{ width: `${Math.min(100, Math.max(0, (x.value / data.max) * 100))}%` }} /></div>
          <b>{x.value.toLocaleString('es-CL')} {data.unit}</b>
        </Fragment>
      ))}
    </div>
    {data.note && <aside>{data.note}</aside>}
  </section>
)

export const PendingNote = ({ id, data }: { id: string; data: BlockData['note'] }) => (
  <div id={id} className={copy(true)}>
    <aside className="pend"><b>{data.heading}</b> {data.body}</aside>
  </div>
)

/** Un texto sin encabezado justo después de una cita destacada continúa la sección. */
const continues = (b: Block, prev?: Block) =>
  b.type === 'text' && !b.data.heading && !b.data.kicker && prev?.type === 'quote' && prev.data.kind === 'destacada'

function renderBlock(b: Block, ctx: HeroContext, sizes: ImageSizes, prev?: Block): ReactNode {
  switch (b.type) {
    case 'hero': return <SpecialArticleHero key={b.id} id={b.id} data={b.data} ctx={ctx} />
    case 'text': return <EditorialText key={b.id} id={b.id} data={b.data} cont={continues(b, prev)} />
    case 'quote': return <EditorialQuote key={b.id} id={b.id} data={b.data} />
    case 'stats': return <EditorialMetrics key={b.id} id={b.id} data={b.data} />
    case 'comparison': return <ComparisonBlock key={b.id} id={b.id} data={b.data} />
    case 'gallery': return <GalleryBlock key={b.id} id={b.id} data={b.data} sizes={sizes} />
    case 'table': return <EditorialTable key={b.id} id={b.id} data={b.data} />
    case 'timeline': return <EditorialTimeline key={b.id} id={b.id} data={b.data} />
    case 'chart': return <EditorialChart key={b.id} id={b.id} data={b.data} />
    case 'note': return <PendingNote key={b.id} id={b.id} data={b.data} />
  }
}

export default function SpecialArticle({ content, mode, title, country, author, publishedAt, sources = [], sizes = {} }: {
  content: SpecialContent
  mode: RenderMode
  title: string
  country: string
  author: string
  publishedAt: string | null
  sources?: PublicSource[]
  sizes?: ImageSizes
}) {
  const isPublic = mode === 'public'
  const ctx = {
    title, country, author, navText: content.settings.navText,
    date: isPublic && publishedAt ? formatDate(publishedAt) : 'Borrador',
  }
  // Los pendientes editoriales nunca llegan al público, aunque la columna se publicara por otra vía.
  const blocks = isPublic ? content.blocks.filter((b) => b.type !== 'note') : content.blocks
  const linked = sources.filter((s) => s.url)
  return (
    <section id="reportaje" className={`nbx ${lora.variable}`} data-mode={mode}>
      {!isPublic && <div className="notice">Borrador para revisión de datos. No publicado. Por favor, no compartir.</div>}
      {blocks.map((b, i) => renderBlock(b, ctx, sizes, blocks[i - 1]))}
      <footer className="wrap foot">
        <small>Fuentes y créditos</small>
        {content.settings.closing && <p>{content.settings.closing}</p>}
        {linked.length > 0 && (
          <ul>
            {linked.map((s, i) => (
              <li key={i}><a href={s.url} target="_blank" rel="noopener noreferrer">{[s.publisher, s.title].filter(Boolean).join(' · ')}</a></li>
            ))}
          </ul>
        )}
        <a href="#reportaje">Volver al inicio ↑</a>
      </footer>
    </section>
  )
}
