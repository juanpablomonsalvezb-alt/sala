import { beforeAll, describe, expect, it } from 'vitest'
import { IDS, as, createDb } from './db/create-db.mjs'

type Rows = { rows: Record<string, unknown>[] }
let db: Awaited<ReturnType<typeof createDb>>

const q = (role: string, user: string | null, sql: string, params: unknown[] = []) =>
  (as(db, role, user, (tx: { query: (s: string, p: unknown[]) => Promise<unknown> }) => tx.query(sql, params)) as Promise<Rows>).then((r) => r.rows)
const own = (sql: string, params?: unknown[]) => q('authenticated', IDS.official, sql, params)
const anon = (sql: string, params?: unknown[]) => q('anon', null, sql, params)
const root = (sql: string) => (db.query(sql) as Promise<Rows>).then((r) => r.rows)

const special = (slug: string, extra = '') =>
  `insert into sala_posts (creator_id, title, slug, article_format, special_content${extra ? ', special_startup_id' : ''})
   values ('${IDS.officialCreator}', 'Especial de prueba', '${slug}', 'special', '{"version":1}'${extra ? `, '${extra}'` : ''}) returning id`
const publish = (id: unknown) => own(`update sala_posts set published_at = now() where id = '${id}'`)
const card = () => root(`select id, historia_path from sala_startups_seguidas where slug = 'archinode'`).then((r: Rows['rows']) => r[0])
const link = (post: unknown, hash: string, days = 7) =>
  own(`insert into sala_preview_links (post_id, token_hash, token_cifrado, created_by, created_at, expires_at)
       values ('${post}', '${hash.repeat(64)}', 'x', '${IDS.official}', now(), now() + interval '${days} days')`)

beforeAll(async () => { db = await createDb() }, 60_000)

describe('borradores y permisos', () => {
  let id: unknown
  beforeAll(async () => {
    id = (await own(special('borrador')))[0].id
    await own(`insert into sala_post_sources (post_id, title, url, kind, is_own, is_public) values
      ('${id}', 'Entrevista', '', 'primaria', true, true), ('${id}', 'Correo privado', '', 'primaria', true, false)`)
    await own(`insert into sala_post_source_notes select id, 'ref interna' from sala_post_sources where post_id = '${id}'`)
    await own(`insert into sala_post_assets (post_id, storage_path, sha256, mime, width, height, bytes)
      values ('${id}', '${id}/a.webp', '${'a'.repeat(64)}', 'image/webp', 10, 10, 10)`)
    await link(id, 'a')
  })

  it('el público no ve nada de un borrador', async () => {
    for (const t of ['sala_posts', 'sala_post_sources', 'sala_post_source_notes', 'sala_post_assets', 'sala_preview_links', 'sala_post_mentions']) {
      expect(await anon(`select * from ${t}`), t).toHaveLength(0)
    }
  })
  it('otra cuenta tampoco, ni puede tocarlo', async () => {
    expect(await q('authenticated', IDS.other, 'select * from sala_preview_links')).toHaveLength(0)
    expect(await q('authenticated', IDS.other, 'select * from sala_post_assets')).toHaveLength(0)
    expect(await q('authenticated', IDS.other, `update sala_posts set title = 'x' where id = '${id}' returning id`)).toHaveLength(0)
    await expect(q('authenticated', IDS.other, `insert into storage.objects values ('especiales', 'x.webp')`)).rejects.toThrow()
  })
  it('solo la cuenta oficial crea especiales', async () => {
    await expect(q('authenticated', IDS.other,
      `insert into sala_posts (creator_id, title, slug, article_format, special_content) values ('${IDS.otherCreator}', 'x', 'x', 'special', '{}')`,
    )).rejects.toThrow(/Solo Nebbuler/)
  })
  it('un especial necesita contenido', async () => {
    await expect(own(`insert into sala_posts (creator_id, title, slug, article_format) values ('${IDS.officialCreator}', 'x', 'vacio', 'special')`)).rejects.toThrow()
  })
  it('"autorizada" exige dejar constancia', async () => {
    await expect(own(`update sala_post_assets set permission = 'autorizada' where post_id = '${id}'`)).rejects.toThrow()
  })
  it('el enlace no puede durar más de 7 días ni haber dos activos', async () => {
    await expect(link(id, 'b')).rejects.toThrow()
    await own(`update sala_preview_links set revoked_at = now() where post_id = '${id}'`)
    await expect(link(id, 'c', 8)).rejects.toThrow()
    await link(id, 'd')
  })
  it('publicar revoca los enlaces y muestra solo las fuentes públicas', async () => {
    await publish(id)
    expect(await root(`select 1 from sala_preview_links where post_id = '${id}' and revoked_at is null`)).toHaveLength(0)
    expect((await anon('select title from sala_post_sources')).map((r: Rows['rows'][number]) => r.title)).toEqual(['Entrevista'])
    expect(await anon('select * from sala_post_source_notes')).toHaveLength(0)
    expect(await anon('select * from sala_post_assets')).toHaveLength(0)
    await expect(link(id, 'e')).rejects.toThrow()
  })
})

describe('historia_path', () => {
  let cardId: string
  beforeAll(async () => { cardId = (await card()).id as string })

  it('no cambia en borrador y sí al publicar', async () => {
    const id = (await own(special('historia-uno', cardId)))[0].id
    expect((await card()).historia_path).toBeNull()
    await publish(id)
    expect((await card()).historia_path).toBe('/nebbuler/historia-uno')
  })
  it('sigue al slug', async () => {
    await own(`update sala_posts set slug = 'historia-nueva' where slug = 'historia-uno'`)
    expect((await card()).historia_path).toBe('/nebbuler/historia-nueva')
  })
  it('no pisa otra historia sin permiso, y con permiso sí', async () => {
    const id = (await own(special('historia-dos', cardId)))[0].id
    await publish(id)
    expect((await card()).historia_path).toBe('/nebbuler/historia-nueva')
    await own(`update sala_posts set published_at = null where id = '${id}'`)
    await own(`update sala_posts set replace_historia = true where id = '${id}'`)
    await publish(id)
    expect((await card()).historia_path).toBe('/nebbuler/historia-dos')
  })
  it('despublicar la reemplazada no borra la vigente', async () => {
    await own(`update sala_posts set published_at = null where slug = 'historia-nueva'`)
    expect((await card()).historia_path).toBe('/nebbuler/historia-dos')
  })
  it('despublicar la vigente la quita de la tarjeta', async () => {
    await own(`update sala_posts set published_at = null where slug = 'historia-dos'`)
    expect((await card()).historia_path).toBeNull()
  })
  it('borrar una historia publicada también', async () => {
    const id = (await own(special('historia-tres', cardId)))[0].id
    await publish(id)
    await own(`delete from sala_posts where id = '${id}'`)
    expect((await card()).historia_path).toBeNull()
  })
})
