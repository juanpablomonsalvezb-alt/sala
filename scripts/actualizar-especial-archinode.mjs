#!/usr/bin/env node
// Lleva el borrador EXISTENTE de Archinode a la edición definitiva del HTML. Nunca publica ni activa la franja.
//
//   ESPECIAL_SUPABASE_URL=… ESPECIAL_SUPABASE_KEY=… node scripts/actualizar-especial-archinode.mjs \
//     "<archivo.html>" --portada=<portada.jpg> --base=<respaldo/datos.json>      (compara, no escribe)
//   … --aplicar --confirmar-host=<host> --respaldo=<carpeta nueva>               (respalda y escribe)
//   … --restaurar=<respaldo/datos.json> --confirmar-host=<host>                  (vuelve al respaldo)
//
// Se detiene si la columna está publicada o si alguien la editó después de --base.
// Repetirlo no duplica nada: imágenes por huella, fuentes y mencionados por identidad.
import { createHash, randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { parseDocument, DomUtils } from 'htmlparser2'
import { createClient } from '@supabase/supabase-js'
import { contentToHtml, emptyContent, parseContent } from '../src/lib/special/content.ts'
import { imageInfo } from '../src/lib/special/image-info.ts'

const POST_ID = '09f7fc51-82e1-4e23-9cd6-ba612fcdc9b5'
const TITLE = 'Archinode y la oportunidad de construir el próximo software para arquitectos desde México'
const CREDIT = 'Imágenes y referencias facilitadas por Archinode.'
const IMPORTED_CREDIT = 'Material visual proporcionado por Archinode.'

const args = process.argv.slice(2)
const opt = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)
const stop = (msg) => { console.error(`✗ ${msg}`); process.exit(1) }
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')

// ── Lectura del HTML ────────────────────────────────────────────────────────
function readHtml(file) {
  const doc = parseDocument(readFileSync(file, 'utf8'))
  const all = (test, root = doc) => DomUtils.findAll(test, root.children)
  const tag = (name, root) => all((e) => e.name === name, root)
  const cls = (name, root) => all((e) => (e.attribs.class ?? '').split(/\s+/).includes(name), root)
  const one = (list, what) => list[0] ?? stop(`No encontré ${what} en el HTML.`)
  const id = (v) => one(all((e) => e.attribs.id === v), `#${v}`)
  // Los espacios duros del diseño se guardan como espacios normales, salvo entre separadores.
  const text = (el) => DomUtils.textContent(el).trim()
  const kick = (el) => text(el).replace(/^✦\s*/, '')
  const inner = (el) => DomUtils.getInnerHTML(el, { encodeEntities: 'utf8' }).replace(/<(\/?)i>/g, '<$1em>')
  const html = (nodes) => nodes.filter((n) => ['p', 'h2', 'h3'].includes(n.name)).map((n) => `<${n.name}>${inner(n)}</${n.name}>`).join('')
  const ref = (src, alt) => {
    const m = /^data:image\/[a-z+]+;base64,(.+)$/.exec(src ?? '') ?? stop('Una imagen no viene incrustada.')
    return { assetId: sha(Buffer.from(m[1], 'base64')), alt } // huella: después se cambia por el ID guardado
  }
  const pair = (root, ratio) => {
    const p = one(cls('pair', root), 'un comparador')
    const [after, before] = tag('img', p)
    const [beforeLabel, afterLabel] = cls('lab', p).map(text)
    return { before: ref(before.attribs.src, before.attribs.alt), after: ref(after.attribs.src, after.attribs.alt), beforeLabel, afterLabel, initial: Number(tag('input', p)[0].attribs.value), ratio }
  }
  const cta = (root) => { const a = one(cls('cta', root), 'un enlace interno'); return { ctaText: text(a).replace(/\s*↓︎?$/, ''), ctaTarget: a.attribs.href.slice(1) } }
  // Sección de texto: encabezado propio en su campo, el resto en el cuerpo.
  const section = (idv, over = {}, nodes = id(idv).children) => {
    const own = nodes.filter((n) => n.name)
    const kicker = own[0]?.name === 'small' ? kick(own.shift()) : ''
    const heading = own[0]?.name === 'h2' ? text(own.shift()) : ''
    return { id: idv, type: 'text', data: { kicker, heading, body: html(own), dropCap: false, highlight: false, ...over } }
  }
  const points = (root) => cls('puntos', root)[0].children.filter((n) => n.name === 'div').map((d) => {
    const head = d.children.find((n) => n.name)
    return [text(head), d.children.filter((n) => n !== head).map(DomUtils.textContent).join('').trim()]
  })

  const hero = one(cls('hero'), 'la cabecera')
  const by = one(cls('by', hero), 'la firma')
  const caption = tag('span', tag('figcaption', hero)[0]).map(text)
  const studio = id('studio')
  const gallery = id('galeria')
  const script = tag('script').map(DomUtils.textContent).join('\n')
  const photos = [...script.matchAll(/'(data:image\/[^']+)'/g)].map((m) => m[1])
  const alts = [...(/cafe\.alt=\[([^\]]+)\]/.exec(script)?.[1] ?? '').matchAll(/'([^']*)'/g)].map((m) => m[1])
  const buttons = tag('button', gallery).map(text)
  if (photos.length !== 3 || alts.length !== 3 || buttons.length !== 3) stop('La galería no tiene tres vistas.')
  const [line, nums, graph] = ['line', 'nums', 'graph'].map((c) => one(cls(c).filter((e) => e.name === 'section'), `el panel ${c}`))
  const pend = one(cls('pend'), 'la nota pendiente')
  const pendTitle = tag('b', pend)[0]
  const empresa = id('empresa')
  const quote = tag('blockquote', empresa)[0]
  const at = empresa.children.indexOf(quote)
  const cite = tag('cite', quote)[0]
  const [name, role] = text(cite).split(' · ')
  const bars = one(cls('bars', graph), 'las barras')
  const years = bars.children.filter((n) => n.type === 'text' && n.data.trim()).map((n) => n.data.trim())
  const values = tag('b', bars).map((b) => Number(text(b).replace(/\s*%$/, '')))
  const fills = tag('i', bars)
  const foot = one(cls('foot'), 'el cierre')
  const note = (root) => text(tag('aside', root)[0])

  const content = emptyContent()
  content.settings.navText = text(one(cls('desk'), 'la navegación'))
  content.settings.closing = text(foot.children.find((n) => n.name === 'p'))
  content.blocks = [
    { id: 'portada', type: 'hero', data: {
      ...pair(hero, '896/1200'), kicker: 'Especial Nebbuler', intro: text(tag('p', hero)[0]),
      attribution: DomUtils.textContent(by).split('Borrador')[1].trim(), ...cta(hero), theme: 'dark', caption: caption[0], captionRight: caption[1],
    } },
    section('inicio', { dropCap: true }),
    { id: 'cronologia', type: 'timeline', data: { variant: 'panel', kicker: text(tag('small', line)[0]), heading: '',
      items: points(line).map(([date, description]) => ({ date, title: '', description, source: 'Entrevista con Alejandro Betancourt', status: 'realizado' })) } },
    { id: 'studio', type: 'comparison', data: {
      ...pair(studio, '1649/2048'), layout: 'texto', kicker: kick(tag('small', studio)[0]), heading: text(tag('h2', studio)[0]),
      body: html(tag('p', studio)), ...cta(studio), caption: text(tag('figcaption', studio)[0]), captionRight: '',
    } },
    section('mas'),
    { id: 'pendiente-modelo', type: 'note', data: { heading: text(pendTitle), body: pend.children.filter((n) => n !== pendTitle).map(DomUtils.textContent).join('').trim() } },
    section('comunidad'),
    { id: 'cifras', type: 'stats', data: { variant: 'panel', kicker: text(tag('small', nums)[0]), note: note(nums),
      items: points(nums).map(([value, description]) => ({ value, unit: '', description, source: 'Entrevista con Alejandro Betancourt', date: '2026-12-21' })) } },
    { id: 'galeria', type: 'gallery', data: { kicker: kick(tag('small', gallery)[0]), heading: text(tag('h2', gallery)[0]), theme: 'dark',
      body: text(tag('p', gallery)[0]), credit: 'Archinode', items: photos.map((src, i) => ({ label: buttons[i], image: ref(src, alts[i]), caption: '' })) } },
    section('empresa', {}, empresa.children.slice(0, at)),
    { id: 'cita', type: 'quote', data: { kind: 'destacada', text: quote.children.filter((n) => n !== cite).map(DomUtils.textContent).join('').trim(), name, role, attribution: '' } },
    section('empresa-2', {}, empresa.children.slice(at + 1)),
    section('mercado'),
    { id: 'adopcion', type: 'chart', data: { kicker: text(tag('small', graph)[0]), heading: text(tag('h2', graph)[0]), unit: '%', max: 100, note: note(graph),
      items: years.map((label, i) => ({ label, value: values[i], highlight: fills[i].attribs.class === 'new' })) } },
    section('grafico'),
    section('final', { highlight: true }),
    section('tiempo'),
  ]
  const links = tag('a', one(foot.children.filter((n) => n.name === 'ul'), 'las fuentes')).map((a) => ({ url: a.attribs.href, label: text(a) }))
  const title = text(tag('h1')[0]).replace(/\.$/, '')
  if (title !== TITLE) stop('El título del HTML no es el acordado.')
  const editorial = cls('ed')[0].children.filter((n) => n.name === 'p').slice(0, 3).map((p) => text(p).replace(/^.*?\s·\s/, ''))
  return { content, links, title, intro: content.blocks[0].data.intro, summary: editorial }
}

// ── Base de datos ───────────────────────────────────────────────────────────
const url = process.env.ESPECIAL_SUPABASE_URL
const key = process.env.ESPECIAL_SUPABASE_KEY
if (!url || !key) stop('Faltan ESPECIAL_SUPABASE_URL y ESPECIAL_SUPABASE_KEY (no se leen de .env a propósito).')
const host = new URL(url).host
const db = createClient(url, key, { auth: { persistSession: false } })
const must = ({ data, error }, what) => (error ? stop(`${what}: ${error.message}`) : data)
const writing = args.includes('--aplicar') || !!opt('restaurar')
if (writing && opt('confirmar-host') !== host) stop(`Vas a escribir en ${host}. Repite con --confirmar-host=${host}`)

const RELATED = ['sala_post_assets', 'sala_post_sources', 'sala_post_mentions', 'sala_portada_pendiente']
async function snapshot() {
  const t = { sala_posts: must(await db.from('sala_posts').select('*').eq('id', POST_ID), 'Leer la columna') }
  for (const name of RELATED) t[name] = must(await db.from(name).select('*').eq('post_id', POST_ID), name)
  t.sala_post_source_notes = t.sala_post_sources.length ? must(await db.from('sala_post_source_notes').select('*').in('source_id', t.sala_post_sources.map((s) => s.id)), 'Referencias') : []
  t.sala_preview_links = must(await db.from('sala_preview_links').select('id, post_id, created_at, expires_at, revoked_at').eq('post_id', POST_ID), 'Enlaces')
  return t
}
const draft = (t) => {
  const p = t.sala_posts[0] ?? stop('No existe el borrador de Archinode.')
  if (p.published_at) stop('La columna está publicada: este script solo toca borradores.')
  if (p.article_format !== 'special') stop('La columna ya no es un Especial.')
  return p
}
const updateDraft = async (fields, what) => {
  const rows = must(await db.from('sala_posts').update(fields).eq('id', POST_ID).is('published_at', null).select('id'), what)
  if (rows.length !== 1) stop(`${what}: no se actualizó (¿se publicó mientras tanto?).`)
}

// ── Restaurar ───────────────────────────────────────────────────────────────
if (opt('restaurar')) {
  const { tablas: old } = JSON.parse(readFileSync(opt('restaurar'), 'utf8'))
  if (old.sala_posts[0]?.id !== POST_ID) stop('Ese respaldo no es de Archinode.')
  const now = await snapshot()
  draft(now)
  const { id: _id, creator_id: _c, created_at: _t, published_at: _p, view_count: _v, ...fields } = old.sala_posts[0]
  await updateDraft(fields, 'Restaurar columna')
  // Primero se repone lo antiguo y después se quita lo añadido: nunca queda a medias sin fuentes.
  for (const [name, rows, conflict] of [
    ['sala_post_assets', old.sala_post_assets, 'id'], ['sala_post_sources', old.sala_post_sources, 'id'],
    ['sala_post_source_notes', old.sala_post_source_notes, 'source_id'], ['sala_post_mentions', old.sala_post_mentions, 'post_id,company_id'],
  ]) if (rows.length) must(await db.from(name).upsert(rows, { onConflict: conflict }), `Restaurar ${name}`)
  const keepSources = new Set(old.sala_post_sources.map((s) => s.id))
  for (const s of now.sala_post_sources) if (!keepSources.has(s.id)) must(await db.from('sala_post_sources').delete().eq('id', s.id), 'Quitar fuente')
  const keep = new Set(old.sala_post_mentions.map((m) => m.company_id))
  for (const m of now.sala_post_mentions) if (!keep.has(m.company_id)) must(await db.from('sala_post_mentions').delete().eq('post_id', POST_ID).eq('company_id', m.company_id), 'Quitar mención')
  console.log('✓ Borrador restaurado. La imagen de portada queda guardada, sin usar.')
  process.exit(0)
}

// ── Actualizar ──────────────────────────────────────────────────────────────
const file = args.find((a) => !a.startsWith('--')) ?? stop('Indica la ruta del HTML.')
const target = readHtml(file)
const before = await snapshot()
const post = draft(before)

const cover = readFileSync(opt('portada') ?? stop('Falta --portada=<archivo.jpg>.'))
const coverInfo = imageInfo(cover)
if (coverInfo?.width !== 1200 || coverInfo.height !== 630) stop('La portada debe medir 1200 × 630.')

const assets = new Map(before.sala_post_assets.map((a) => [a.sha256, a]))
const missing = new Set()
for (const b of target.content.blocks) for (const r of [b.data.before, b.data.after, ...(b.data.items ?? []).map((i) => i.image)]) {
  if (!r) continue
  const a = assets.get(r.assetId)
  if (a) r.assetId = a.id; else missing.add(r.assetId)
}
if (missing.size) stop(`Hay ${missing.size} imágenes del HTML que no están en el almacenamiento del especial.`)
target.content.settings.franja = parseContent(post.special_content)?.settings.franja ?? target.content.settings.franja
const content = parseContent(target.content) ?? stop('El contenido generado no pasa la validación.')

const derived = contentToHtml(content)
const words = derived.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean)
const fields = (coverId) => ({
  title: target.title,
  subtitle: target.intro,
  summary: target.summary,
  meta_description: target.intro,
  tags: ['Archinode', 'México', 'Inteligencia Artificial', 'Arquitectura', 'Software', 'Inteligencia artificial generativa', 'PropTech', 'Renderizado', 'SaaS', 'Startups mexicanas'],
  country: 'México',
  sector: 'AI',
  sectors_extra: ['SaaS', 'Proptech'],
  stage: null,
  cover_image_url: coverId ? `/especiales/media/${coverId}` : null,
  cover_alt: 'Comparación entre el modelo arquitectónico de una torre de oficinas y la visualización generada con inteligencia artificial mediante Archinode.',
  cover_focus_x: 50,
  cover_focus_y: 50,
  special_content: content,
  content: derived,
  excerpt: words.join(' ').slice(0, 200),
  read_time_minutes: Math.max(1, Math.ceil(words.length / 200)),
})

const KIND = { 'www.riba.org': 'dato', 'www.architecture.com': 'dato' }
const sources = [
  { match: (s) => s.is_own && s.source_date === '2026-12-21', row: { title: 'Entrevista de Sebastián Monsálvez con Alejandro Betancourt', publisher: 'Nebbuler', url: '', source_date: '2026-12-21', kind: 'primaria', is_own: true, is_public: true } },
  ...target.links.map(({ url: u, label }) => {
    const [publisher, title] = [/^(.+?) · (.+)$/.exec(label)?.[1], /^(.+?) · (.+)$/.exec(label)?.[2]]
    return { match: (s) => s.url === u, row: { publisher, title, url: u, source_date: null, kind: KIND[new URL(u).host] ?? 'primaria', is_own: false, is_public: true } }
  }),
]
const mentions = [['Archinode', 'startup', 'https://www.archinode.studio/'], ['Google', 'corporacion', 'https://www.google.com/'], ['Meta', 'corporacion', 'https://www.meta.com/'], ['TikTok', 'corporacion', 'https://www.tiktok.com/']]

const coverAsset = assets.get(sha(cover))
const wanted = fields(coverAsset?.id)
const changed = Object.keys(wanted).filter((k) => !isDeepStrictEqual(post[k], wanted[k]))
const base = JSON.parse(readFileSync(opt('base') ?? stop('Falta --base=<respaldo/datos.json>.'), 'utf8')).tablas
const edited = Object.keys(wanted).filter((k) => !isDeepStrictEqual(post[k], base.sala_posts[0][k]))
console.log(`Borrador: ${post.id} · ${host}`)
console.log(`Bloques: ${content.blocks.map((b) => b.type).join(', ')}`)
console.log(`Campos que cambian: ${changed.join(', ') || 'ninguno'}`)
console.log(`Portada: ${coverAsset ? 'ya guardada' : 'se subirá al almacenamiento privado, con permiso pendiente'}`)
console.log(`Enlaces privados activos (no se tocan): ${before.sala_preview_links.filter((l) => !l.revoked_at && l.expires_at > new Date().toISOString()).length}`)
if (edited.length && changed.length) stop(`Alguien editó el borrador después del respaldo base (${edited.join(', ')}). No se escribe nada.`)
if (!args.includes('--aplicar')) { console.log('\nComparación sin escritura.'); process.exit(0) }

const dir = opt('respaldo') ?? stop('Falta --respaldo=<carpeta nueva>.')
if (existsSync(join(dir, 'datos.json'))) stop('Esa carpeta ya tiene un respaldo.')
mkdirSync(dir, { recursive: true })
writeFileSync(join(dir, 'datos.json'), JSON.stringify({ fecha: new Date().toISOString(), tablas: before }, null, 2), { mode: 0o600 })

let coverId = coverAsset?.id
if (!coverId) {
  const path = `${POST_ID}/${randomUUID()}.${coverInfo.ext}`
  must(await db.storage.from('especiales').upload(path, cover, { contentType: coverInfo.mime }), 'Subir portada')
  coverId = must(await db.from('sala_post_assets').insert({
    post_id: POST_ID, storage_path: path, sha256: sha(cover), mime: coverInfo.mime, width: 1200, height: 630, bytes: cover.length,
    credit: CREDIT, provenance: 'Composición de Nebbuler con las dos imágenes de la torre facilitadas por Archinode',
  }).select('id').single(), 'Registrar portada').id
}
must(await db.from('sala_post_assets').update({ credit: CREDIT }).eq('post_id', POST_ID).eq('credit', IMPORTED_CREDIT), 'Créditos')

for (const [name, kind, website_url] of mentions) {
  const found = must(await db.from('sala_companies').select('id').ilike('name', name).eq('kind', kind).limit(1), name)[0]
    ?? must(await db.from('sala_companies').insert({ name, kind, website_url }).select('id').single(), `Crear ${name}`)
  if (!before.sala_post_mentions.some((m) => m.company_id === found.id)) must(await db.from('sala_post_mentions').insert({ post_id: POST_ID, company_id: found.id }), `Mencionar ${name}`)
}

// Las fuentes que la edición definitiva no cita se conservan, pero dejan de ser públicas.
const used = new Set()
for (const [position, { match, row }] of sources.entries()) {
  const found = before.sala_post_sources.find(match)
  if (found) { used.add(found.id); must(await db.from('sala_post_sources').update({ ...row, position }).eq('id', found.id), 'Fuente') }
  else must(await db.from('sala_post_sources').insert({ ...row, position, post_id: POST_ID }), 'Fuente')
}
for (const [i, s] of before.sala_post_sources.filter((x) => !used.has(x.id)).entries()) {
  must(await db.from('sala_post_sources').update({ is_public: false, position: sources.length + i }).eq('id', s.id), 'Fuente privada')
}

await updateDraft(fields(coverId), 'Actualizar columna')

const after = await snapshot()
const p = draft(after)
for (const k of ['id', 'creator_id', 'slug', 'special_startup_id', 'created_at', 'replace_historia']) if (p[k] !== post[k]) stop(`Cambió ${k}.`)
if (!isDeepStrictEqual(parseContent(p.special_content), content)) stop('El contenido guardado no coincide.')
if (after.sala_portada_pendiente.length !== before.sala_portada_pendiente.length) stop('Cambió la franja.')
console.log(`\n✓ Borrador actualizado, sin publicar. Fuentes: ${after.sala_post_sources.length} · Mencionados: ${after.sala_post_mentions.length} · Imágenes: ${after.sala_post_assets.length}`)
console.log(`  Respaldo previo: ${join(dir, 'datos.json')}`)
