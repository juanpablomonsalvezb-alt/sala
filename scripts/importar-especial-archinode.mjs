#!/usr/bin/env node
// Importa el HTML aprobado de Archinode como BORRADOR de un Especial Nebbuler.
// No ejecuta el JavaScript del archivo y nunca publica.
//
//   node scripts/importar-especial-archinode.mjs "<archivo.html>"              (prueba: no escribe)
//   IMPORT_SUPABASE_URL=… IMPORT_SUPABASE_KEY=… node scripts/importar-especial-archinode.mjs \
//     "<archivo.html>" --aplicar --confirmar-host=<host de la URL>
import { createHash, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { parseDocument, DomUtils } from 'htmlparser2'
import { createClient } from '@supabase/supabase-js'
import { contentToHtml, emptyContent, parseContent } from '../src/lib/special/content.ts'
import { imageInfo } from '../src/lib/special/image-info.ts'

const args = process.argv.slice(2)
const file = args.find((a) => !a.startsWith('--'))
const apply = args.includes('--aplicar')
const stop = (msg) => { console.error(`✗ ${msg}`); process.exit(1) }
if (!file) stop('Indica la ruta del HTML.')

const html = readFileSync(file, 'utf8')
const doc = parseDocument(html)
const all = (test, root = doc) => DomUtils.findAll(test, root.children ?? [root])
const tag = (name, root) => all((e) => e.name === name, root)
const cls = (name, root) => all((e) => (e.attribs.class ?? '').split(/\s+/).includes(name), root)
const one = (list, what) => list[0] ?? stop(`No encontré ${what}: ¿es el archivo aprobado?`)
const text = (el) => DomUtils.textContent(el).replace(/^[ \n]+|[ \n]+$/g, '')
const inner = (el) => DomUtils.getInnerHTML(el, { encodeEntities: 'utf8' })
const byId = (id) => one(all((e) => e.attribs.id === id), `#${id}`)
const kicker = (el) => text(el).replace(/^✦\s*/, '')

// ── Imágenes (sin duplicados, sin alterarlas) ───────────────────────────────
const images = new Map() // sha256 → {bytes, info}
function addImage(src) {
  const m = /^data:image\/[a-z+]+;base64,(.+)$/.exec(src ?? '') ?? stop('Una imagen no viene incrustada.')
  const bytes = Buffer.from(m[1], 'base64')
  const sha = createHash('sha256').update(bytes).digest('hex')
  const info = imageInfo(bytes) ?? stop('Formato de imagen no reconocido.')
  images.set(sha, { bytes, info })
  return sha
}

// ── Contenido ───────────────────────────────────────────────────────────────
function comparison(root, ratio) {
  const pair = one(cls('pair', root), 'un comparador')
  const [after, before] = tag('img', pair)
  const labels = cls('lab', pair).map(text)
  return {
    before: { assetId: addImage(before.attribs.src), alt: before.attribs.alt },
    after: { assetId: addImage(after.attribs.src), alt: after.attribs.alt },
    beforeLabel: labels[0], afterLabel: labels[1], initial: Number(one(tag('input', pair), 'el deslizador').attribs.value), ratio,
  }
}
const bodyOf = (root) =>
  root.children.filter((c) => c.name === 'p').map((p) => `<p>${inner(p)}</p>`).join('')

const hero = one(cls('hero'), 'la cabecera')
const heroCta = one(cls('cta', hero), 'el enlace de la cabecera')
const captionSpans = tag('span', one(tag('figcaption', hero), 'el pie de la cabecera'))
const by = one(cls('by', hero), 'la atribución')
const attribution = []
let line = ''
let afterBreak = false
for (const node of by.children) {
  if (node.name === 'br') { if (afterBreak) attribution.push(line); line = ''; afterBreak = true }
  else line += DomUtils.textContent(node)
}
attribution.push(line)

const opening = byId('inicio')
const openingBody = opening.children.filter((c) => c.name === 'p' || c.name === 'h2')
  .map((c) => `<${c.name}>${inner(c)}</${c.name}>`).join('')

const studio = byId('studio')
const studioCta = one(cls('cta', studio), 'el enlace del estudio')
const copies = cls('copy').filter((c) => c.name === 'div')
if (copies.length !== 2) stop('La estructura del texto cambió.')
const [school, reading] = copies

const gallery = byId('galeria')
const cafe = byId('cafe')
const script = tag('script').map((s) => DomUtils.textContent(s)).join('\n')
const sources = [...script.matchAll(/'(data:image\/[^']+)'/g)].map((m) => m[1])
const alts = [...(/cafe\.alt=\[([^\]]+)\]/.exec(script)?.[1] ?? '').matchAll(/'([^']*)'/g)].map((m) => m[1])
const buttons = tag('button', gallery).map(text)
if (sources.length !== 3 || buttons.length !== 3) stop('La galería no tiene tres perspectivas.')

const content = emptyContent()
content.settings = {
  navText: text(one(cls('desk'), 'el texto de navegación')),
  closing: text({ ...one(cls('foot'), 'el cierre'), children: one(cls('foot'), 'el cierre').children.filter((c) => c.name !== 'a') }).replace(/\s+$/, ''),
}
content.blocks = [
  { id: 'portada', type: 'hero', data: {
    ...comparison(hero, '896/1200'),
    kicker: 'Especial Nebbuler',
    intro: text(one(tag('p', hero), 'la pregunta introductoria')),
    attribution: attribution.join('\n'),
    ctaText: text(heroCta).replace(/ ↓︎?$/, ''),
    ctaTarget: heroCta.attribs.href.slice(1),
    theme: 'dark',
    caption: text(captionSpans[0]),
    captionRight: text(captionSpans[1]),
  } },
  { id: 'inicio', type: 'text', data: { kicker: '', heading: '', body: openingBody.replace(/<p class="drop">/, '<p>'), dropCap: true } },
  { id: 'studio', type: 'comparison', data: {
    ...comparison(studio, '1649/2048'),
    layout: 'texto',
    kicker: kicker(one(tag('small', studio), 'el antetítulo')),
    heading: text(one(tag('h2', studio), 'el encabezado')),
    body: tag('p', studio).map((p) => `<p>${inner(p)}</p>`).join(''),
    ctaText: text(studioCta).replace(/ ↓︎?$/, ''),
    ctaTarget: studioCta.attribs.href.slice(1),
    caption: text(one(tag('figcaption', studio), 'el pie')),
    captionRight: '',
  } },
  { id: 'aulas', type: 'text', data: { kicker: '', heading: text(one(tag('h2', school), 'un encabezado')), body: bodyOf(school), dropCap: false } },
  { id: 'galeria', type: 'gallery', data: {
    kicker: kicker(one(tag('small', gallery), 'el antetítulo')),
    heading: text(one(tag('h2', gallery), 'el encabezado')),
    theme: 'dark',
    body: text(one(tag('p', gallery), 'el texto')),
    credit: 'Archinode',
    items: sources.map((src, i) => ({
      label: buttons[i],
      image: { assetId: addImage(src), alt: i === 0 ? cafe.attribs.alt : alts[i] },
      caption: '',
    })),
  } },
  { id: 'lectura', type: 'text', data: { kicker: kicker(one(tag('small', reading), 'el antetítulo')), heading: text(one(tag('h2', reading), 'un encabezado')), body: bodyOf(reading), dropCap: false } },
]
if (images.size !== 7) stop(`Esperaba 7 imágenes únicas y hay ${images.size}.`)

const title = text(one(tag('h1'), 'el título')).replace(/\.$/, '')
const post = {
  title,
  slug: 'archinode-software-arquitectos-mexico',
  subtitle: 'Archinode nació en México para acelerar la visualización arquitectónica. Con recursos propios y más de mil registros, sus fundadores buscan llevar la IA al trabajo diario de los despachos.',
  summary: [
    'Archinode superó los mil registros desde su lanzamiento en marzo, desarrollando su plataforma de IA con recursos propios.',
    'La startup mexicana busca reducir el tiempo y los recursos necesarios para visualizar y explorar proyectos arquitectónicos.',
    'La adopción entre despachos profesionales, las integraciones con software 3D y su capacidad para generar ingresos recurrentes.',
  ],
  category: 'Startups y Negocios',
  country: 'México',
  sector: 'AI',
  sectors_extra: ['SaaS'],
  stage: null,
  fact_date: '2026-12-21',
  fact_date_confirmed: true,
  tags: ['Archinode', 'Inteligencia Artificial', 'México', 'Arquitectura', 'SaaS', 'IA Generativa', 'Bootstrapping', 'Visualización Arquitectónica', 'Startups LATAM'],
  meta_description: 'Archinode, startup mexicana de IA para arquitectura, superó los mil registros con recursos propios y busca transformar la visualización profesional.',
  article_format: 'special',
  column_kind: 'analisis',
  post_type: 'post',
  is_free: true,
  published_at: null,
}
const postSources = [
  { title: 'Entrevista de Nebbuler con Alejandro Betancourt', url: '', source_date: '2026-12-21', consulted_at: null, kind: 'primaria', is_own: true, is_public: true, ref: 'Entrevista propia de Nebbuler del 21/12/2026.' },
  { title: 'Correo de Francisco Monarrez a Nebbuler', url: '', source_date: '2026-12-15', consulted_at: null, kind: 'primaria', is_own: true, is_public: false, ref: 'Correo recibido por Nebbuler el 15/12/2026.' },
  { title: 'Documentación oficial de Archinode', url: 'https://www.archinode.studio/docs/inicio-rapido', source_date: null, consulted_at: '2026-12-27', kind: 'primaria', is_own: false, is_public: true, ref: '' },
]

console.log(`Título: ${post.title}`)
console.log(`Bloques: ${content.blocks.map((b) => b.type).join(', ')}`)
console.log(`Imágenes únicas: ${images.size}`)
for (const [sha, i] of images) console.log(`  ${sha.slice(0, 10)}  ${i.info.width}×${i.info.height}  ${Math.round(i.bytes.length / 1024)} KB`)
console.log(`Fuentes: ${postSources.length} (${postSources.filter((s) => !s.is_public).length} privada)`)
console.log('Estado: borrador · Portada: pendiente · Permisos: pendientes de revisión')
if (!parseContent(content)) stop('El contenido generado no pasa la validación.')

if (!apply) {
  console.log('\nPrueba sin escritura. Para importar: --aplicar --confirmar-host=<host>')
  process.exit(0)
}

// ── Escritura ───────────────────────────────────────────────────────────────
const url = process.env.IMPORT_SUPABASE_URL
const key = process.env.IMPORT_SUPABASE_KEY
if (!url || !key) stop('Faltan IMPORT_SUPABASE_URL e IMPORT_SUPABASE_KEY (no se leen de .env a propósito).')
const host = new URL(url).host
if (!args.includes(`--confirmar-host=${host}`)) stop(`Vas a escribir en ${host}. Repite con --confirmar-host=${host}`)
const db = createClient(url, key, { auth: { persistSession: false } })
const must = ({ data, error }, what) => (error ? stop(`${what}: ${error.message}`) : data)

const creator = must(await db.from('sala_creators').select('id').eq('is_official', true).limit(1), 'Cuenta oficial')[0] ?? stop('No hay cuenta oficial.')
const existing = must(
  await db.from('sala_posts').select('id, slug, title, published_at').or(`slug.eq.${post.slug},title.ilike.*archinode*`),
  'Buscar borradores',
)
if (existing.length) {
  console.log('\nYa existe y NO se modifica (podría tener cambios del editor):')
  for (const p of existing) console.log(`  ${p.id} · ${p.published_at ? 'publicada' : 'borrador'} · ${p.title}`)
  process.exit(0)
}
let company = must(await db.from('sala_companies').select('id').ilike('name', 'archinode').eq('kind', 'startup').limit(1), 'Empresa')[0]
const card = must(await db.from('sala_startups_seguidas').select('id').eq('slug', 'archinode').limit(1), 'Tarjeta')[0]

const created = must(
  await db.from('sala_posts').insert({ ...post, creator_id: creator.id, content: '', special_content: emptyContent(), special_startup_id: card?.id ?? null }).select('id').single(),
  'Crear borrador',
)
try {
  const ids = new Map()
  for (const [sha, { bytes, info }] of images) {
    const path = `${created.id}/${randomUUID()}.${info.ext}`
    must(await db.storage.from('especiales').upload(path, bytes, { contentType: info.mime }), 'Subir imagen')
    const asset = must(await db.from('sala_post_assets').insert({
      post_id: created.id, storage_path: path, sha256: sha, mime: info.mime, width: info.width, height: info.height, bytes: bytes.length,
      credit: 'Material visual proporcionado por Archinode.', provenance: 'Archinode',
    }).select('id').single(), 'Registrar imagen')
    ids.set(sha, asset.id)
  }
  for (const b of content.blocks) {
    for (const ref of [b.data.before, b.data.after, ...(b.data.items ?? []).map((i) => i.image)]) if (ref) ref.assetId = ids.get(ref.assetId)
  }
  const derived = contentToHtml(content)
  const words = derived.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean)
  must(await db.from('sala_posts').update({
    special_content: content, content: derived, excerpt: words.join(' ').slice(0, 200), read_time_minutes: Math.max(1, Math.ceil(words.length / 200)),
  }).eq('id', created.id), 'Guardar contenido')

  if (!company) company = must(await db.from('sala_companies').insert({ name: 'Archinode', kind: 'startup', website_url: 'https://www.archinode.studio/' }).select('id').single(), 'Crear empresa')
  must(await db.from('sala_post_mentions').insert({ post_id: created.id, company_id: company.id }), 'Mención')
  for (const [position, { ref, ...source }] of postSources.entries()) {
    const row = must(await db.from('sala_post_sources').insert({ ...source, position, post_id: created.id }).select('id').single(), 'Fuente')
    if (ref) must(await db.from('sala_post_source_notes').insert({ source_id: row.id, internal_ref: ref }), 'Referencia')
  }
  const check = must(await db.from('sala_posts').select('published_at, special_content').eq('id', created.id).single(), 'Verificar')
  if (check.published_at || parseContent(check.special_content)?.blocks.length !== content.blocks.length) stop('La verificación falló.')
  console.log(`\n✓ Borrador creado: ${created.id}\n  Editor: /dashboard/nueva-publicacion?edit=${created.id}`)
} catch (e) {
  console.error(`Falló a mitad. Borra el borrador ${created.id} desde Publicaciones antes de reintentar.`)
  throw e
}
