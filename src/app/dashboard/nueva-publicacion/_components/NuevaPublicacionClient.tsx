'use client'

import { useState, useCallback, useTransition, type CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { createPost, updatePost } from '../_actions'
import { UPLOAD_CATEGORIES, formatMB, uploadFile } from '@/lib/upload-client'
import { useFileUpload } from '@/components/use-file-upload'
import { generatePdfCoverFile } from '@/lib/pdf-thumbnail'
import type { MentionCompany } from '@/lib/mentions'
import { coverObjectPosition, type CoverFocus } from '@/lib/cover-focus'
import MentionsField from './MentionsField'
import { ColumnFields, type ColumnFieldsValue } from './ColumnFields'
import { validateColumn } from '@/lib/column-rules'
import { emptyContent, franjaIssues, specialIssues, type SpecialContent } from '@/lib/special/content'
import SpecialEditor, { type ProtagonistOption } from './special/SpecialEditor'
import SharePreview from './special/SharePreview'
import type { Asset } from '../_asset-actions'
import type { FranjaAdmin } from '@/lib/franja'
import { FranjaDialog, FranjaSwitch, useFranja } from './special/FranjaControl'

type PostInitial = {
  id: string
  title: string
  content: string
  isFree: boolean
  isPublished: boolean
  postType: 'post' | 'revista'
  columnKind: 'analisis' | 'opinion'
  coverImageUrl: string | null
  revistaPdfPath: string | null
  revistaPdfName: string | null
  revistaPdfSize: number | null
  mentions: MentionCompany[]
  coverFocusX: number
  coverFocusY: number
  category: string | null
  sector: string | null
  tags: string[]
  metaDescription: string | null
  subtitle?: string | null
  coverAlt?: string | null
  summary?: string[] | null
  factDate?: string | null
  factDateConfirmed?: boolean | null
  country?: string | null
  countriesExtra?: string[] | null
  sectorsExtra?: string[] | null
  stage?: string | null
  sources?: ColumnFieldsValue['sources']
  articleFormat?: 'standard' | 'special'
  specialContent?: SpecialContent | null
  specialStartupId?: string | null
  replaceHistoria?: boolean
  slug?: string
}

// Guardamos el path dentro del bucket privado, no una URL: la URL se firma
// por lector en el momento de mostrar la edición.
type RevistaPdf = { path: string; name: string; size: number } | null

const NebbulerEditor = dynamic(() => import('@/components/nebbuler-editor'), {
  ssr: false,
  loading: () => (
    <div
      style={{
        maxWidth: '680px',
        margin: '0 auto',
        padding: '48px 24px',
        minHeight: '500px',
        fontFamily: "'Libre Baskerville', Georgia, serif",
        fontSize: '21px',
        color: '#BBBBBB',
      }}
    >
      Cargando editor…
    </div>
  ),
})

type Visibility = 'gratuita' | 'suscriptores'
type PostType = 'post' | 'revista'
// Lo que elige quien escribe; se traduce a post_type + column_kind al guardar.
type Formato = 'analisis' | 'opinion' | 'revista'

export default function NuevaPublicacionClient({
  initial,
  isOfficial = false,
  companies: initialCompanies = [],
  startups = [],
  assets: initialAssets = [],
  franja: initialFranja = null,
}: {
  franja?: FranjaAdmin | null
  startups?: ProtagonistOption[]
  assets?: Asset[]
  initial: PostInitial | null
  isOfficial?: boolean
  companies?: MentionCompany[]
}) {
  const isEditing = !!initial
  const [companies, setCompanies] = useState<MentionCompany[]>(initialCompanies)
  const [mentions, setMentions] = useState<MentionCompany[]>(initial?.mentions ?? [])
  const [coverFocus, setCoverFocus] = useState<CoverFocus>({
    x: initial?.coverFocusX ?? 50,
    y: initial?.coverFocusY ?? 0,
  })
  const [title, setTitle] = useState(initial?.title ?? '')
  const [visibility, setVisibility] = useState<Visibility>(
    initial?.isFree ? 'gratuita' : 'suscriptores'
  )
  const [content, setContent] = useState(initial?.content ?? '')
  const [formato, setFormato] = useState<Formato>(
    initial?.postType === 'revista' ? 'revista' : (initial?.columnKind ?? 'analisis')
  )
  const postType: PostType = formato === 'revista' ? 'revista' : 'post'
  const columnKind = formato === 'opinion' ? 'opinion' : 'analisis'
  const [coverImageUrl, setCoverImageUrl] = useState(initial?.coverImageUrl ?? '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [sector, setSector] = useState(initial?.sector ?? '')
  const [tagsInput, setTagsInput] = useState((initial?.tags ?? []).join(', '))
  const [metaDescription, setMetaDescription] = useState(initial?.metaDescription ?? '')
  const [cf, setCf] = useState<ColumnFieldsValue>({
    subtitle: initial?.subtitle ?? '',
    coverAlt: initial?.coverAlt ?? '',
    summary: initial?.summary ?? ['', '', ''],
    factDate: initial?.factDate ?? '',
    factDateConfirmed: !!initial?.factDateConfirmed,
    country: initial?.country ?? '',
    countriesExtra: initial?.countriesExtra ?? [],
    sectorsExtra: initial?.sectorsExtra ?? [],
    stage: initial?.stage ?? '',
    sources: initial?.sources ?? [],
  })
  const router = useRouter()
  const [articleFormat, setArticleFormat] = useState<'standard' | 'special'>(initial?.articleFormat ?? 'standard')
  const isSpecial = articleFormat === 'special'
  const [specialContent, setSpecialContent] = useState<SpecialContent>(initial?.specialContent ?? emptyContent())
  const [startupId, setStartupId] = useState(initial?.specialStartupId ?? '')
  const [replaceHistoria, setReplaceHistoria] = useState(!!initial?.replaceHistoria)
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [assets, setAssets] = useState<Asset[]>(initialAssets)
  const [sharing, setSharing] = useState(false)
  const franja = useFranja(initial?.id ?? '', initialFranja)
  const specialFields = isSpecial
    ? { articleFormat, specialContent, specialStartupId: startupId || null, replaceHistoria, slug }
    : {}
  const columnExtra = {
    ...specialFields,
    subtitle: cf.subtitle,
    coverAlt: cf.coverAlt,
    summary: cf.summary,
    factDate: cf.factDate,
    factDateConfirmed: cf.factDateConfirmed,
    country: cf.country,
    countriesExtra: cf.countriesExtra,
    sectorsExtra: cf.sectorsExtra,
    stage: cf.stage,
    sources: cf.sources,
  }
  // La puerta de publicación solo aplica a columnas de Nebbuler Oficial.
  const gateActive = isOfficial && postType === 'post'
  const issues = gateActive
    ? validateColumn({
        title,
        subtitle: cf.subtitle,
        coverImageUrl,
        coverAlt: cf.coverAlt,
        summary: [0, 1, 2].map((i) => cf.summary[i] ?? ''),
        columnKind,
        factDate: cf.factDate,
        factDateConfirmed: cf.factDateConfirmed,
        country: cf.country,
        sectorMain: sector,
        sectorsExtra: cf.sectorsExtra,
        stage: cf.stage,
        sources: cf.sources,
        mentions: mentions.map((m) => ({ name: m.name, websiteUrl: m.websiteUrl })),
      })
    : []
  if (gateActive && isSpecial) {
    for (const message of specialIssues(specialContent, assets, {
      coverUrl: coverImageUrl,
      fields: [title, cf.subtitle, cf.summary, cf.coverAlt, metaDescription, tagsInput, slug, cf.sources.filter((s) => s.isPublic !== false).map((s) => [s.title, s.publisher])],
    })) issues.push({ field: 'special', anchor: 'field-assets', message })
  }
  const publishBlocked = gateActive && issues.length > 0
  // Huella de lo que se guarda, para avisar que la vista previa muestra lo último guardado.
  const snapshot = JSON.stringify([title, content, coverImageUrl, cf, mentions.map((m) => m.id), category, sector, tagsInput, metaDescription, isSpecial && [specialContent, startupId, slug, franja.on]])
  const [savedSnapshot, setSavedSnapshot] = useState(snapshot)
  const dirty = snapshot !== savedSnapshot
  const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
  const [revistaPdf, setRevistaPdf] = useState<RevistaPdf>(
    initial?.revistaPdfPath
      ? {
          path: initial.revistaPdfPath,
          name: initial.revistaPdfName ?? 'edicion.pdf',
          size: initial.revistaPdfSize ?? 0,
        }
      : null
  )
  const [savedMsg, setSavedMsg] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  // `esperado` llega cuando ya se confirmó el reemplazo del especial que está en portada.
  const handleSaveDraft = useCallback((esperado?: string) => {
    if (!title.trim()) {
      setError('El título es obligatorio para guardar.')
      return
    }
    if (isSpecial && franja.ask('guardar', esperado)) return
    setError('')
    startTransition(async () => {
      const result = isEditing && initial
        ? await updatePost({
            postId: initial.id,
            title: title.trim(),
            content,
            isFree: visibility === 'gratuita',
            publish: false,
            postType,
            columnKind,
            coverImageUrl,
            coverFocus,
            revistaPdf,
            mentionIds: mentions.map((m) => m.id),
            category,
            sector,
            tags,
            metaDescription,
            ...columnExtra,
            ...(isSpecial ? { franja: franja.input(esperado) } : {}),
          })
        : await createPost({
            title: title.trim(),
            content,
            isFree: visibility === 'gratuita',
            publish: false,
            postType,
            columnKind,
            coverImageUrl,
            coverFocus,
            revistaPdf,
            mentionIds: mentions.map((m) => m.id),
            category,
            sector,
            tags,
            metaDescription,
            ...columnExtra,
          })

      if (result.error) setError(result.error)
      else {
        setSavedSnapshot(snapshot)
        if (result.conflicto) return franja.conflict('guardar', result.conflicto)
        if (isSpecial && isEditing && !result.aviso) franja.saved(title.trim(), !!initial?.isPublished)
        if (result.aviso) return setError(result.aviso)
        // Un especial recién creado pasa a edición: necesario para imágenes y vista previa.
        if (isSpecial && !isEditing && result.postId) router.replace(`/dashboard/nueva-publicacion?edit=${result.postId}`)
        setSavedMsg('✓ Borrador guardado')
        setTimeout(() => setSavedMsg(''), 3000)
      }
    })
  }, [title, content, visibility, isEditing, initial, postType, columnKind, coverImageUrl, coverFocus, revistaPdf, mentions, category, sector, tags, metaDescription, columnExtra, isSpecial, snapshot, router, franja])

  const handlePublish = useCallback((esperado?: string) => {
    const plainText = content.replace(/<[^>]*>/g, '').trim()
    // En una edición de la Revista el PDF ES el contenido: no exigimos cuerpo.
    const hasBody = isSpecial ? specialContent.blocks.length > 0 : postType === 'revista' ? !!revistaPdf || !!plainText : !!plainText
    if (!title.trim() || !hasBody) {
      setError(
        postType === 'revista'
          ? 'Para publicar una edición necesitas un título y el PDF (o texto en el cuerpo).'
          : 'El título y el contenido son obligatorios para publicar.'
      )
      return
    }
    if (isSpecial && franja.ask('publicar', esperado)) return
    setError('')
    startTransition(async () => {
      const result = isEditing && initial
        ? await updatePost({
            postId: initial.id,
            title: title.trim(),
            content,
            isFree: visibility === 'gratuita',
            publish: true,
            postType,
            columnKind,
            coverImageUrl,
            coverFocus,
            revistaPdf,
            mentionIds: mentions.map((m) => m.id),
            category,
            sector,
            tags,
            metaDescription,
            ...columnExtra,
            ...(isSpecial ? { franja: franja.input(esperado) } : {}),
          })
        : await createPost({
            title: title.trim(),
            content,
            isFree: visibility === 'gratuita',
            publish: true,
            postType,
            columnKind,
            coverImageUrl,
            coverFocus,
            revistaPdf,
            mentionIds: mentions.map((m) => m.id),
            category,
            sector,
            tags,
            metaDescription,
            ...columnExtra,
          })

      if (result?.error) setError(result.error)
      else if (result?.conflicto) franja.conflict('publicar', result.conflicto)
      else if (result?.aviso) setError(result.aviso)
    })
  }, [title, content, visibility, isEditing, initial, postType, columnKind, coverImageUrl, coverFocus, revistaPdf, mentions, category, sector, tags, metaDescription, columnExtra, isSpecial, specialContent, franja])

  return (
    <main
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
        background: '#fff',
      }}
    >
      <header
        style={{
          flexShrink: 0,
          background: '#fff',
          borderBottom: '1px solid #DEDEDE',
          padding: '12px clamp(12px, 4vw, 32px)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Link
          href="/dashboard"
          style={{
            fontSize: '13px',
            color: '#666',
            textDecoration: 'none',
            fontFamily: 'var(--font-sans, sans-serif)',
            transition: 'color 0.15s',
          }}
        >
          ← Dashboard
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', justifyContent: 'flex-end', marginLeft: 'auto' }}>
          {isEditing && (
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: '#FF4F00',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                fontFamily: 'var(--font-sans, sans-serif)',
              }}
            >
              Editando · {initial?.isPublished ? 'Publicado' : 'Borrador'}
            </span>
          )}
          {error && (
            <span style={{ fontSize: '12px', color: '#FF4F00', fontFamily: 'var(--font-sans, sans-serif)' }}>
              {error}
            </span>
          )}
          {savedMsg && !error && (
            <span style={{ fontSize: '12px', color: '#666', fontFamily: 'var(--font-sans, sans-serif)' }}>
              {savedMsg}
            </span>
          )}

          {initial && !initial.isPublished && (
            <>
              <a href={`/preview/admin/${initial.id}`} target="_blank" rel="noreferrer" title="Muestra la última versión guardada" style={{ fontSize: '13px', color: '#121212', fontFamily: 'var(--font-sans, sans-serif)' }}>Vista previa</a>
              <button type="button" onClick={() => setSharing(true)} style={{ fontSize: '13px', background: '#fff', border: '1px solid #DEDEDE', padding: '7px 12px', cursor: 'pointer', fontFamily: 'var(--font-sans, sans-serif)' }}>Compartir vista previa</button>
            </>
          )}
          <button
            onClick={() => handleSaveDraft()}
            disabled={isPending || (publishBlocked && !!initial?.isPublished)}
            style={{
              fontSize: '13px',
              fontWeight: 500,
              color: '#121212',
              background: '#fff',
              border: '1px solid #DEDEDE',
              padding: '7px 16px',
              cursor: isPending ? 'not-allowed' : 'pointer',
              opacity: isPending ? 0.5 : 1,
              fontFamily: 'var(--font-sans, sans-serif)',
            }}
          >
            {isPending ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Guardar borrador'}
          </button>

          <button
            onClick={() => handlePublish()}
            disabled={isPending || publishBlocked}
            title={publishBlocked ? 'Completa los pendientes para publicar' : undefined}
            style={{
              fontSize: '13px',
              fontWeight: 600,
              color: '#fff',
              background: '#121212',
              border: '1px solid #121212',
              padding: '7px 20px',
              cursor: isPending || publishBlocked ? 'not-allowed' : 'pointer',
              opacity: isPending || publishBlocked ? 0.5 : 1,
              fontFamily: 'var(--font-sans, sans-serif)',
            }}
          >
            {isPending
              ? 'Publicando…'
              : isEditing && initial?.isPublished
                ? 'Actualizar →'
                : 'Publicar →'}
          </button>
        </div>
        {isSpecial && (
          <FranjaSwitch
            franja={franja}
            isNew={!initial}
            isPublished={!!initial?.isPublished}
            issues={franjaIssues(specialContent, assets)}
          />
        )}
      </header>
      <FranjaDialog franja={franja} onReplace={(action, id) => (action === 'publicar' ? handlePublish(id) : handleSaveDraft(id))} />

      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ maxWidth: '780px', margin: '0 auto', padding: '0 52px' }}>
          {publishBlocked && (
            <div
              role="status"
              data-testid="pending-list"
              style={{
                margin: '20px 0 0', padding: '12px 16px', border: '1px solid #DEDEDE',
                borderLeft: '3px solid #FF4F00', background: '#FAFAFA',
                fontFamily: 'var(--font-sans, sans-serif)', fontSize: '13px', color: '#121212',
              }}
            >
              <strong style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Pendiente para publicar ({issues.length})
              </strong>
              <ul style={{ margin: '8px 0 0', paddingLeft: '18px', lineHeight: 1.6 }}>
                {issues.map((it, i) => (
                  <li key={`${it.field}-${i}`}>
                    <a
                      href={`#${it.anchor}`}
                      onClick={(e) => {
                        e.preventDefault()
                        document.getElementById(it.anchor)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                      }}
                      style={{ color: '#121212', textDecoration: 'underline' }}
                    >
                      {it.message}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {isOfficial && formato !== 'revista' && (
            <fieldset style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', border: 0, padding: 0, margin: '24px 0 0', fontFamily: 'var(--font-sans, sans-serif)' }}>
              <legend style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#666', fontWeight: 600, marginBottom: '8px' }}>Formato de publicación</legend>
              {([
                ['standard', 'Columna convencional', 'Noticias, rondas de inversión, análisis de mercado y actualidad del ecosistema emprendedor.'],
                ['special', '✦ Especial Nebbuler', 'Reportajes originales, entrevistas y experiencias editoriales interactivas.'],
              ] as const).map(([value, name, help]) => (
                <label key={value} style={{ flex: '1 1 260px', border: `1px solid ${articleFormat === value ? '#121212' : '#DEDEDE'}`, padding: '10px 12px', cursor: isEditing ? 'default' : 'pointer', opacity: isEditing && articleFormat !== value ? 0.4 : 1 }}>
                  <span style={{ display: 'flex', gap: '8px', fontSize: '13px', fontWeight: 600 }}>
                    <input type="radio" name="article-format" checked={articleFormat === value} disabled={isEditing} onChange={() => setArticleFormat(value)} />
                    {name}
                  </span>
                  <span style={{ display: 'block', fontSize: '12px', color: '#666', marginTop: '4px' }}>{help}</span>
                </label>
              ))}
              {isEditing && <span style={{ flexBasis: '100%', fontSize: '11px', color: '#767676' }}>El formato se elige al crear la publicación.</span>}
            </fieldset>
          )}
          <input
            id="field-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError('')
            }}
            placeholder="El título de tu análisis…"
            style={{
              width: '100%',
              fontFamily: "'Libre Baskerville', Georgia, serif",
              fontSize: '40px',
              fontWeight: 700,
              color: '#121212',
              lineHeight: 1.2,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              padding: '48px 0 16px',
              letterSpacing: '-0.02em',
            }}
            className="placeholder:text-[#CCC]"
          />

          {!isSpecial && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '24px',
              paddingBottom: '24px',
              borderBottom: '1px solid #DEDEDE',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
                color: '#666',
                fontWeight: 600,
                fontFamily: 'var(--font-sans, sans-serif)',
              }}
            >
              Acceso
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              {(
                [
                  { value: 'gratuita', label: 'Gratuita' },
                  { value: 'suscriptores', label: 'Solo suscriptores' },
                ] as { value: Visibility; label: string }[]
              ).map((opt) => (
                <label
                  key={opt.value}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-sans, sans-serif)',
                    fontSize: '13px',
                    color: visibility === opt.value ? '#121212' : '#666',
                    fontWeight: visibility === opt.value ? 600 : 400,
                  }}
                  onClick={() => setVisibility(opt.value)}
                >
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      border: `1px solid ${visibility === opt.value ? '#121212' : '#DEDEDE'}`,
                      background: visibility === opt.value ? '#121212' : '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {visibility === opt.value && (
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fff' }} />
                    )}
                  </div>
                  {opt.label}
                </label>
              ))}
            </div>
          </div>
          )}

          {isOfficial && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                padding: '20px 0',
                borderBottom: '1px solid #DEDEDE',
              }}
            >
              {!isSpecial && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                    color: '#666',
                    fontWeight: 600,
                    fontFamily: 'var(--font-sans, sans-serif)',
                  }}
                >
                  Tipo
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  {(
                    [
                      { value: 'analisis', label: 'Análisis' },
                      { value: 'opinion', label: 'Opinión' },
                      { value: 'revista', label: 'Edición de Revista' },
                    ] as { value: Formato; label: string }[]
                  ).map((opt) => (
                    <label
                      key={opt.value}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        fontFamily: 'var(--font-sans, sans-serif)',
                        fontSize: '13px',
                        color: formato === opt.value ? '#121212' : '#666',
                        fontWeight: formato === opt.value ? 600 : 400,
                      }}
                      onClick={() => setFormato(opt.value)}
                    >
                      <div
                        style={{
                          width: '16px',
                          height: '16px',
                          borderRadius: '50%',
                          border: `1px solid ${formato === opt.value ? '#121212' : '#DEDEDE'}`,
                          background: formato === opt.value ? '#121212' : '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {formato === opt.value && (
                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fff' }} />
                        )}
                      </div>
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>
              )}

              <div id="field-cover">
                <CoverImageField
                  value={coverImageUrl}
                  onChange={setCoverImageUrl}
                  focus={coverFocus}
                  onFocusChange={setCoverFocus}
                />
              </div>
              {postType === 'post' && (
                <div id="field-cover-alt">
                  <label style={{ ...SEO_LABEL_STYLE, display: 'block', marginBottom: '6px', fontSize: '10px' }} htmlFor="cover-alt-input">
                    Texto alternativo de la portada
                  </label>
                  <input
                    id="cover-alt-input" type="text" value={cf.coverAlt}
                    onChange={(e) => setCf({ ...cf, coverAlt: e.target.value })}
                    placeholder="Describe lo que se ve en la imagen"
                    style={SEO_INPUT_STYLE}
                  />
                </div>
              )}

              {postType === 'revista' && (
                <RevistaPdfField
                  value={revistaPdf}
                  onChange={setRevistaPdf}
                  hasCover={!!coverImageUrl}
                  onCoverGenerated={setCoverImageUrl}
                />
              )}

              <div id="field-mentions">
                <MentionsField
                  options={companies}
                  value={mentions}
                  onChange={setMentions}
                  onOptionAdded={(c) => setCompanies((prev) => [...prev, c])}
                />
              </div>

              {postType === 'post' && (
                <ColumnFields
                  value={cf}
                  onChange={setCf}
                  sector={sector}
                  onSectorChange={setSector}
                  columnKind={columnKind}
                />
              )}

              <SeoFields
                category={category}
                onCategoryChange={setCategory}
                tagsInput={tagsInput}
                onTagsInputChange={setTagsInput}
                metaDescription={metaDescription}
                onMetaDescriptionChange={setMetaDescription}
              />
            </div>
          )}

          {isSpecial ? (
            <SpecialEditor
              postId={initial?.id ?? null}
              content={specialContent}
              onChange={setSpecialContent}
              assets={assets}
              onAssets={setAssets}
              slug={slug}
              onSlug={setSlug}
              locked={!!initial?.isPublished}
              startups={startups}
              startupId={startupId}
              onStartup={setStartupId}
              replaceHistoria={replaceHistoria}
              onReplace={setReplaceHistoria}
            />
          ) : (
            <NebbulerEditor
              content={content}
              onChange={setContent}
              placeholder="Escribe tu análisis. Tus lectores lo esperan."
            />
          )}
        </div>
      </div>
      {sharing && initial && (
        <SharePreview
          postId={initial.id}
          title={title}
          format={isSpecial ? '✦ Especial Nebbuler' : 'Columna convencional'}
          dirty={dirty}
          onClose={() => setSharing(false)}
        />
      )}
    </main>
  )
}

// ─── Detalles de la publicación ────────────────────────────────────────────────
// Categoría, sector, etiquetas y meta descripción — sin país, no aplica a
// columnas. La meta descripción alimenta el <meta name="description"> real;
// las demás solo se muestran como detalle en la publicación ya online.

const SEO_LABEL_STYLE: CSSProperties = {
  fontSize: '11px',
  textTransform: 'uppercase',
  letterSpacing: '0.12em',
  color: '#666',
  fontWeight: 600,
  fontFamily: 'var(--font-sans, sans-serif)',
}

const SEO_INPUT_STYLE: CSSProperties = {
  width: '100%',
  fontFamily: 'var(--font-sans, sans-serif)',
  fontSize: '14px',
  color: '#121212',
  background: '#fff',
  border: '1px solid #DEDEDE',
  borderRadius: '6px',
  padding: '9px 12px',
  outline: 'none',
}

function SeoFields({
  category,
  onCategoryChange,
  tagsInput,
  onTagsInputChange,
  metaDescription,
  onMetaDescriptionChange,
}: {
  category: string
  onCategoryChange: (v: string) => void
  tagsInput: string
  onTagsInputChange: (v: string) => void
  metaDescription: string
  onMetaDescriptionChange: (v: string) => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <span style={SEO_LABEL_STYLE}>Detalles de la publicación</span>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 200px' }}>
          <label style={{ ...SEO_LABEL_STYLE, display: 'block', marginBottom: '6px', fontSize: '10px' }}>
            Categoría
          </label>
          <input
            type="text"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            placeholder="Startups y Negocios"
            style={SEO_INPUT_STYLE}
          />
        </div>
      </div>

      <div>
        <label style={{ ...SEO_LABEL_STYLE, display: 'block', marginBottom: '6px', fontSize: '10px' }}>
          Etiquetas (separadas por coma)
        </label>
        <input
          type="text"
          value={tagsInput}
          onChange={(e) => onTagsInputChange(e.target.value)}
          placeholder="Venture Capital, Decision Intelligence, Seed, LATAM"
          style={SEO_INPUT_STYLE}
        />
      </div>

      <div>
        <label style={{ ...SEO_LABEL_STYLE, display: 'block', marginBottom: '6px', fontSize: '10px' }}>
          Meta descripción ({metaDescription.length}/160)
        </label>
        <textarea
          value={metaDescription}
          onChange={(e) => onMetaDescriptionChange(e.target.value.slice(0, 160))}
          placeholder="Opcional. Si la dejas vacía se usa la bajada."
          rows={2}
          style={{ ...SEO_INPUT_STYLE, resize: 'vertical', fontFamily: 'var(--font-sans, sans-serif)' }}
        />
      </div>
    </div>
  )
}

// ─── Portada ──────────────────────────────────────────────────────────────────
// Antes era solo un input de URL (había que exportar de Canva y pegar el link).
// Ahora se sube el archivo directo a nuestro storage; el campo de URL queda
// como opción secundaria para portadas que ya viven en otro lado.

function CoverImageField({
  value,
  onChange,
  focus,
  onFocusChange,
}: {
  value: string
  onChange: (url: string) => void
  focus: CoverFocus
  onFocusChange: (focus: CoverFocus) => void
}) {
  const [showUrlField, setShowUrlField] = useState(false)
  const { input, open, uploading, error: uploadError, setError: setUploadError } =
    useFileUpload('image', useCallback((r) => {
      onChange(r.url)
      setShowUrlField(false)
    }, [onChange]))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {input}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={open}
          disabled={uploading}
          style={{
            fontFamily: 'var(--font-sans, sans-serif)',
            fontSize: '13px',
            fontWeight: 500,
            color: '#121212',
            background: '#fff',
            border: '1px solid #121212',
            padding: '9px 16px',
            cursor: uploading ? 'wait' : 'pointer',
            opacity: uploading ? 0.6 : 1,
          }}
        >
          {uploading ? 'Subiendo…' : value ? 'Cambiar portada' : 'Subir imagen de portada'}
        </button>

        {value && !uploading && (
          <button
            type="button"
            onClick={() => { onChange(''); setUploadError('') }}
            style={{
              fontFamily: 'var(--font-sans, sans-serif)',
              fontSize: '13px',
              color: '#999',
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Quitar
          </button>
        )}

        {!value && !uploading && (
          <button
            type="button"
            onClick={() => setShowUrlField((v) => !v)}
            style={{
              fontFamily: 'var(--font-sans, sans-serif)',
              fontSize: '12px',
              color: '#999',
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            o pegar una URL
          </button>
        )}

        <span
          style={{
            fontFamily: 'var(--font-sans, sans-serif)',
            fontSize: '11px',
            color: '#BBB',
          }}
        >
          JPG, PNG o WebP · hasta 8 MB · opcional
        </span>
      </div>

      {showUrlField && !value && (
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://… (ej. exportada desde Canva)"
          style={{
            width: '100%',
            fontFamily: 'var(--font-sans, sans-serif)',
            fontSize: '13px',
            color: '#121212',
            background: '#FAFAFA',
            border: '1px solid #DEDEDE',
            padding: '10px 12px',
            outline: 'none',
          }}
          className="placeholder:text-[#999]"
        />
      )}

      {uploadError && (
        <p
          style={{
            fontFamily: 'var(--font-sans, sans-serif)',
            fontSize: '12px',
            color: '#C0392B',
            margin: 0,
          }}
        >
          {uploadError}
        </p>
      )}

      {value && (
        // <img> y no next/image: la URL puede venir de cualquier host pegado a mano.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt="Vista previa de la portada"
          style={{
            width: '100%',
            maxHeight: '220px',
            objectFit: 'cover',
            ...coverObjectPosition(focus.x, focus.y),
            border: '1px solid #DEDEDE',
            background: '#FAFAFA',
            display: 'block',
          }}
          onError={() => setUploadError('No se pudo cargar esa imagen. Revisa la URL.')}
        />
      )}

      {value && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
          {(
            [
              { key: 'x', label: 'Encuadre horizontal' },
              { key: 'y', label: 'Encuadre vertical' },
            ] as { key: 'x' | 'y'; label: string }[]
          ).map((s) => (
            <label
              key={s.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontFamily: 'var(--font-sans, sans-serif)',
                fontSize: '12px',
                color: '#666',
              }}
            >
              <span style={{ width: '140px', flexShrink: 0 }}>{s.label}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={focus[s.key]}
                onChange={(e) => onFocusChange({ ...focus, [s.key]: Number(e.target.value) })}
                style={{ flex: 1 }}
              />
            </label>
          ))}
          <button
            type="button"
            onClick={() => onFocusChange({ x: 50, y: 0 })}
            style={{
              alignSelf: 'flex-start',
              fontFamily: 'var(--font-sans, sans-serif)',
              fontSize: '12px',
              color: '#999',
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Restablecer encuadre
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Edición de la Revista en PDF ─────────────────────────────────────────────
// La Revista se diseña como una revista de verdad y se exporta a PDF. Sube
// directo a Storage con URL firmada, así que el techo real es el del bucket
// (50 MB), no los 4.5 MB que admite una función de Vercel.

function RevistaPdfField({
  value,
  onChange,
  hasCover,
  onCoverGenerated,
}: {
  value: { path: string; name: string; size: number } | null
  onChange: (pdf: { path: string; name: string; size: number } | null) => void
  hasCover: boolean
  onCoverGenerated: (url: string) => void
}) {
  const [generatingCover, setGeneratingCover] = useState(false)
  const { input, open, uploading, error: uploadError, setError: setUploadError } =
    useFileUpload('revista', useCallback((r, file) => {
      onChange({ path: r.path, name: r.name, size: r.size })

      // Si no hay portada manual, usar la primera página del PDF como
      // portada. Best-effort: si falla, la edición queda sin portada (cae al
      // fallback de solo texto) pero el PDF ya se subió bien.
      if (!hasCover) {
        setGeneratingCover(true)
        generatePdfCoverFile(file)
          .then((coverFile) => uploadFile(coverFile, 'image'))
          .then((coverResult) => onCoverGenerated(coverResult.url))
          .catch((err) => {
            console.error('[RevistaPdfField] No se pudo generar la portada desde el PDF:', err)
          })
          .finally(() => setGeneratingCover(false))
      }
    }, [onChange, hasCover, onCoverGenerated]))

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        padding: '14px',
        background: '#FAFAFA',
        border: '1px solid #DEDEDE',
      }}
    >
      {input}
      <span
        style={{
          fontSize: '11px',
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          color: '#666',
          fontWeight: 600,
          fontFamily: 'var(--font-sans, sans-serif)',
        }}
      >
        Edición en PDF
      </span>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={open}
          disabled={uploading}
          style={{
            fontFamily: 'var(--font-sans, sans-serif)',
            fontSize: '13px',
            fontWeight: 500,
            color: '#fff',
            background: '#121212',
            border: '1px solid #121212',
            padding: '9px 16px',
            cursor: uploading ? 'wait' : 'pointer',
            opacity: uploading ? 0.6 : 1,
          }}
        >
          {uploading ? 'Subiendo…' : value ? 'Reemplazar PDF' : 'Subir la revista en PDF'}
        </button>

        {value && !uploading && (
          <button
            type="button"
            onClick={() => { onChange(null); setUploadError('') }}
            style={{
              fontFamily: 'var(--font-sans, sans-serif)',
              fontSize: '13px',
              color: '#999',
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            Quitar
          </button>
        )}

        <span style={{ fontFamily: 'var(--font-sans, sans-serif)', fontSize: '11px', color: '#BBB' }}>
          PDF · hasta {formatMB(UPLOAD_CATEGORIES.revista.maxSize)}
        </span>
      </div>

      {value && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontFamily: 'var(--font-sans, sans-serif)',
            fontSize: '13px',
            color: '#121212',
          }}
        >
          <span style={{ color: '#FF4F00', fontWeight: 600 }}>✓</span>
          <span>{value.name}</span>
          {value.size > 0 && <span style={{ color: '#999' }}>{formatMB(value.size)}</span>}
        </div>
      )}

      {generatingCover && (
        <p style={{ fontFamily: 'var(--font-sans, sans-serif)', fontSize: '12px', color: '#999', margin: 0 }}>
          Generando portada desde el PDF…
        </p>
      )}

      {uploadError && (
        <p style={{ fontFamily: 'var(--font-sans, sans-serif)', fontSize: '12px', color: '#C0392B', margin: 0 }}>
          {uploadError}
        </p>
      )}

      <p
        style={{
          fontFamily: 'var(--font-sans, sans-serif)',
          fontSize: '11px',
          color: '#999',
          margin: 0,
          lineHeight: 1.5,
        }}
      >
        El PDF se muestra incrustado en la página de la edición, con opción de
        descargarlo. El cuerpo de texto de abajo es opcional: sirve como resumen
        y es lo que leen Google y las redes.
      </p>
    </div>
  )
}
