// SOLO PARA PRUEBAS LOCALES. Imita lo mínimo de Supabase (auth, REST y storage) sobre
// la base en memoria, aplicando las políticas RLS y los triggers reales.
//   node tests/db/mini-supabase.mjs   → http://127.0.0.1:54399 (se vacía al apagarlo)
import { readFileSync } from 'node:fs'
import { createServer as createHttp } from 'node:http'
import { createServer as createHttps } from 'node:https'
import { IDS, as, createDb } from './create-db.mjs'

const PORT = Number(process.env.MINI_PORT ?? 54399)
export const PASSWORD = 'clave-local-de-prueba'
const db = await createDb()
// Datos o tablas extra para una prueba concreta.
if (process.env.MINI_SQL) await db.exec(readFileSync(process.env.MINI_SQL, 'utf8'))
const files = new Map() // "bucket/ruta" → {bytes, type}

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
export const jwt = (role, sub) => `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role, sub, aud: 'authenticated', exp: 4102444800 })}.local`
const USERS = { 'oficial@prueba.test': IDS.official, 'otra@prueba.test': IDS.other }
const userObject = (id, email) => ({ id, email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' })

function identity(req) {
  const token = (req.headers.authorization ?? '').replace(/^Bearer /, '') || req.headers.apikey || ''
  if (token.startsWith('sb_secret')) return { role: 'service_role' }
  try {
    const p = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString())
    return { role: p.role, sub: p.sub }
  } catch {
    return { role: 'anon' }
  }
}

const ident = (s) => {
  if (!/^[a-z0-9_]+$/i.test(s)) throw Object.assign(new Error(`identificador: ${s}`), { code: '42601' })
  return `"${s}"`
}
const split = (s) => {
  const out = []
  let depth = 0
  let cur = ''
  for (const c of s) {
    if (c === '(') depth++
    if (c === ')') depth--
    if (c === ',' && !depth) { out.push(cur); cur = '' } else cur += c
  }
  return [...out, cur].map((x) => x.trim()).filter(Boolean)
}

const OPS = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=', like: 'like', ilike: 'ilike' }
function condition(col, expr, params) {
  let [op, ...rest] = expr.split('.')
  let value = rest.join('.')
  let not = ''
  if (op === 'not') { not = 'not '; [op, ...rest] = value.split('.'); value = rest.join('.') }
  if (op === 'is') return `${ident(col)} is ${not}${value === 'null' ? 'null' : value === 'true' ? 'true' : 'false'}`
  if (op === 'in') {
    const list = value.slice(1, -1).split(',').filter(Boolean).map((v) => v.replace(/^"|"$/g, ''))
    if (!list.length) return not ? 'true' : 'false'
    return `${not}${ident(col)}::text in (${list.map((v) => `$${params.push(v)}`).join(',')})`
  }
  if (!OPS[op]) throw Object.assign(new Error(`operador no soportado: ${op}`), { code: '42601' })
  if (op.endsWith('like')) value = value.replace(/\*/g, '%')
  return `${not}${ident(col)} ${OPS[op]} $${params.push(value)}`
}
function where(query, params) {
  const parts = []
  for (const [key, value] of query) {
    if (['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(key) || key.includes('.')) continue
    if (key === 'or') {
      parts.push(`(${split(value.slice(1, -1)).map((c) => { const [col, ...e] = c.split('.'); return condition(col, e.join('.'), params) }).join(' or ')})`)
    } else parts.push(condition(key, value, params))
  }
  return parts.length ? ` where ${parts.join(' and ')}` : ''
}

// Relaciones que el proyecto pide dentro de un select.
const EMBED = { sala_companies: 'company_id', sala_creators: 'creator_id', sala_posts: 'post_id', sala_semillero: 'semillero_id' }
async function shape(tx, table, rows, select) {
  if (!select || select === '*') return rows
  const fields = split(select)
  const out = []
  for (const row of rows) {
    const o = {}
    for (const f of fields) {
      if (f === '*') Object.assign(o, row)
      else if (f.includes('(')) {
        const [rel, inner] = [f.slice(0, f.indexOf('(')).split('!')[0].split(':').pop().trim(), f.slice(f.indexOf('(') + 1, -1)]
        const fk = EMBED[rel]
        if (fk && row[fk] !== undefined) {
          const r = await tx.query(`select row_to_json(t) j from ${ident(rel)} t where id = $1`, [row[fk]])
          o[rel] = r.rows[0] ? (await shape(tx, rel, [r.rows[0].j], inner))[0] : null
        } else o[rel] = []
      } else {
        const [alias, col] = f.includes(':') ? f.split(':') : [f, f]
        if (!(col in row)) throw Object.assign(new Error(`column ${table}.${col} does not exist`), { code: '42703' })
        o[alias] = row[col]
      }
    }
    out.push(o)
  }
  return out
}

async function rest(req, url, table, body, who) {
  const query = [...url.searchParams]
  const select = url.searchParams.get('select')
  const prefer = req.headers.prefer ?? ''
  const wants = req.method === 'GET' || req.method === 'HEAD' || prefer.includes('return=representation')
  return as(db, who.role, who.sub, async (tx) => {
    const params = []
    let sql
    if (req.method === 'GET' || req.method === 'HEAD') {
      const w = where(query, params)
      const order = (url.searchParams.get('order') ?? '').split(',').filter(Boolean)
        .map((o) => { const [c, dir, nulls] = o.split('.'); return `${ident(c)} ${dir === 'desc' ? 'desc' : 'asc'}${nulls === 'nullslast' ? ' nulls last' : ''}` })
      const limit = Number(url.searchParams.get('limit'))
      sql = `select row_to_json(t) j from (select * from ${ident(table)}${w}${order.length ? ` order by ${order.join(',')}` : ''}${limit ? ` limit ${limit}` : ''}) t`
    } else if (req.method === 'POST') {
      const rows = Array.isArray(body) ? body : [body]
      const cols = [...new Set(rows.flatMap(Object.keys))].map(ident).join(',')
      params.push(JSON.stringify(rows))
      const insert = `insert into ${ident(table)} (${cols}) select ${cols} from jsonb_populate_recordset(null::${ident(table)}, $1::jsonb)${prefer.includes('merge-duplicates')
        ? ` on conflict (${split(url.searchParams.get('on_conflict') ?? 'id').map(ident).join(',')}) do update set ${[...new Set(rows.flatMap(Object.keys))].map((c) => `${ident(c)} = excluded.${ident(c)}`).join(',')}` : ''}`
      sql = wants ? `with r as (${insert} returning *) select row_to_json(r) j from r` : insert
    } else if (req.method === 'PATCH') {
      const cols = Object.keys(body).map(ident)
      params.push(JSON.stringify(body))
      const set = cols.map((c) => `${c} = n.${c}`).join(',')
      const w = where(query, params).replace(/"([a-z_0-9]+)"/g, `${ident(table)}."$1"`)
      const update = `update ${ident(table)} set ${set} from (select * from jsonb_populate_record(null::${ident(table)}, $1::jsonb)) n${w}`
      sql = wants ? `with r as (${update} returning ${ident(table)}.*) select row_to_json(r) j from r` : update
    } else {
      const del = `delete from ${ident(table)}${where(query, params)}`
      sql = wants ? `with r as (${del} returning *) select row_to_json(r) j from r` : del
    }
    const result = await tx.query(sql, params)
    return wants ? shape(tx, table, result.rows.map((r) => r.j), select) : []
  })
}

async function storage(req, path, raw, who) {
  let m
  if ((m = /^object\/public\/([^/]+)\/(.+)$/.exec(path))) {
    const f = files.get(`${m[1]}/${m[2]}`)
    return f ? { raw: f.bytes, type: f.type } : { status: 404, json: { message: 'not found' } }
  }
  if ((m = /^object\/([^/]+)$/.exec(path)) && req.method === 'DELETE') {
    for (const p of JSON.parse(raw).prefixes) files.delete(`${m[1]}/${p}`)
    return { json: [] }
  }
  m = /^object\/(?:authenticated\/)?([^/]+)\/(.+)$/.exec(path)
  if (!m) return { status: 404, json: { message: 'no soportado' } }
  const [, bucket, name] = m
  if (req.method === 'POST' || req.method === 'PUT') {
    let bytes = raw
    let type = req.headers['content-type']
    if (type?.startsWith('multipart/')) {
      const form = await new Response(raw, { headers: { 'content-type': type } }).formData()
      const file = [...form.values()].find((v) => typeof v !== 'string')
      bytes = Buffer.from(await file.arrayBuffer())
      type = file.type
    }
    // La política del bucket decide quién puede escribir.
    await as(db, who.role, who.sub, (tx) => tx.query('insert into storage.objects values ($1, $2)', [bucket, name]))
    files.set(`${bucket}/${name}`, { bytes, type })
    return { json: { Key: `${bucket}/${name}`, Id: name } }
  }
  const f = files.get(`${bucket}/${name}`)
  const visible = who.role === 'service_role' || bucket === 'media'
  return f && visible ? { raw: f.bytes, type: f.type } : { status: 404, json: { message: 'not found' } }
}

// Con MINI_TLS_KEY y MINI_TLS_CERT sirve por https (algunas páginas solo aceptan https).
const tls = process.env.MINI_TLS_KEY ? { key: readFileSync(process.env.MINI_TLS_KEY), cert: readFileSync(process.env.MINI_TLS_CERT) } : null
const createServer = (handler) => (tls ? createHttps(tls, handler) : createHttp(handler))

createServer(async (req, res) => {
  const cors = {
    'Access-Control-Allow-Origin': req.headers.origin ?? '*', 'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,HEAD', 'Access-Control-Allow-Credentials': 'true',
  }
  const send = (status, data, type = 'application/json', extra = {}) => {
    res.writeHead(status, { 'Content-Type': type, ...cors, ...extra })
    res.end(data)
  }
  if (req.method === 'OPTIONS') return send(204, '')
  const chunks = []
  for await (const c of req) chunks.push(c)
  const raw = Buffer.concat(chunks)
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`)
  const who = identity(req)
  try {
    const json = () => (raw.length ? JSON.parse(raw) : {})
    if (url.pathname === '/auth/v1/token') {
      const { email, password, refresh_token } = json()
      const id = refresh_token || USERS[email]
      if (!id || (!refresh_token && password !== PASSWORD)) return send(400, JSON.stringify({ error: 'invalid_grant' }))
      const mail = Object.keys(USERS).find((k) => USERS[k] === id)
      return send(200, JSON.stringify({ access_token: jwt('authenticated', id), token_type: 'bearer', expires_in: 3600, expires_at: 4102444800, refresh_token: id, user: userObject(id, mail) }))
    }
    if (url.pathname === '/auth/v1/user') {
      const mail = Object.keys(USERS).find((k) => USERS[k] === who.sub)
      return who.sub ? send(200, JSON.stringify(userObject(who.sub, mail))) : send(401, JSON.stringify({ message: 'no session' }))
    }
    if (url.pathname.startsWith('/auth/')) return send(200, '{}')
    if (url.pathname.startsWith('/storage/v1/')) {
      const r = await storage(req, decodeURIComponent(url.pathname.slice('/storage/v1/'.length)), raw, who)
      return r.raw ? send(200, r.raw, r.type) : send(r.status ?? 200, JSON.stringify(r.json))
    }
    if (url.pathname.startsWith('/rest/v1/rpc/')) {
      const fn = ident(url.pathname.split('/').pop())
      const args = json()
      const names = Object.keys(args)
      const r = await as(db, who.role, who.sub, (tx) => tx.query(`select public.${fn}(${names.map((n, i) => `${ident(n)} => $${i + 1}`).join(',')}) v`, names.map((n) => args[n])))
      return send(200, JSON.stringify(r.rows[0]?.v ?? null))
    }
    if (url.pathname.startsWith('/rest/v1/')) {
      const rows = await rest(req, url, url.pathname.slice('/rest/v1/'.length), raw.length ? json() : null, who)
      const range = { 'Content-Range': `0-${Math.max(0, rows.length - 1)}/${rows.length}` }
      if (req.method === 'HEAD') return send(200, '', 'application/json', range)
      if ((req.headers.accept ?? '').includes('pgrst.object')) {
        if (rows.length !== 1) return send(406, JSON.stringify({ code: 'PGRST116', message: 'JSON object requested', details: `The result contains ${rows.length} rows` }))
        return send(200, JSON.stringify(rows[0]))
      }
      return send(req.method === 'POST' ? 201 : 200, JSON.stringify(rows), 'application/json', range)
    }
    send(404, '{}')
  } catch (e) {
    if (e.code !== '42P01') console.error(req.method, url.pathname, e.code, e.message)
    const status = e.code === '23505' ? 409 : e.code === '42501' ? 403 : e.code === '42P01' ? 404 : 400
    send(status, JSON.stringify({ code: e.code, message: e.message }))
  }
}).listen(PORT, '127.0.0.1', () => console.log(`mini-supabase en http://127.0.0.1:${PORT}`))
