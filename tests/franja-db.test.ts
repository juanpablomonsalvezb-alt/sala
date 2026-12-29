import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it } from 'vitest'
import { IDS, as, createDb } from './db/create-db.mjs'

type Row = Record<string, unknown>
type Tx = { query: (s: string) => Promise<{ rows: Row[] }> }
let db: Awaited<ReturnType<typeof createDb>>

const q = async (role: string, user: string | null, sql: string) =>
  ((await as(db, role, user, (tx: Tx) => tx.query(sql))) as { rows: Row[] }).rows
const own = (sql: string) => q('authenticated', IDS.official, sql)
const root = async (sql: string) => ((await db.query(sql)) as { rows: Row[] }).rows
const crear = async (slug: string, format = 'special') =>
  (await own(`insert into sala_posts (creator_id, title, slug, article_format, special_content)
    values ('${IDS.officialCreator}', 'Título ${slug}', '${slug}', '${format}', '{}') returning id`))[0].id as string
const publicar = (id: string) => own(`update sala_posts set published_at = now() where id = '${id}'`)
const despublicar = (id: string) => own(`update sala_posts set published_at = null where id = '${id}'`)
const sql = (id: string, on: boolean, esperado?: string) =>
  `select sala_portada_definir('${id}', ${on}, ${esperado ? `'${esperado}'` : 'null'}) r`
const definir = async (id: string, on: boolean, esperado?: string) => (await own(sql(id, on, esperado)))[0].r as Row
const activo = async () => (await root('select post_id from sala_portada_especial'))[0].post_id
const pendiente = async (id: string) => (await root(`select * from sala_portada_pendiente where post_id = '${id}'`))[0]

describe('franja de portada', () => {
  let a: string, b: string, c: string
  beforeEach(async () => {
    db = await createDb()
    a = await crear('a'); b = await crear('b'); c = await crear('c')
    await publicar(a)
  }, 60_000)

  it('publicar no activa la franja; encenderla sí y apagarla no despublica', async () => {
    expect(await activo()).toBeNull()
    expect(await definir(a, true)).toEqual({ estado: 'activo' })
    expect(await activo()).toBe(a)
    await definir(a, false)
    expect(await activo()).toBeNull()
    expect((await root(`select published_at from sala_posts where id = '${a}'`))[0].published_at).toBeTruthy()
  })
  it('un borrador guarda la intención sin desplazar al visible y la aplica al publicarse', async () => {
    await definir(a, true)
    expect(await definir(b, true, a)).toEqual({ estado: 'pendiente' })
    expect(await activo()).toBe(a)
    await publicar(b)
    expect(await activo()).toBe(b)
    expect(await pendiente(b)).toBeUndefined()
  })
  it('dos editores a la vez: el segundo recibe el conflicto y no sobrescribe', async () => {
    await publicar(b); await publicar(c)
    await definir(a, true)
    expect((await definir(b, true, a)).estado).toBe('activo')
    expect(await definir(c, true, a)).toMatchObject({ estado: 'conflicto', actual_id: b, actual_titulo: 'Título b' })
    expect(await activo()).toBe(b)
  })
  it('si cambió el destacado autorizado, publica sin sustituirlo y pide confirmación', async () => {
    await definir(a, true)
    await definir(c, true, a)
    await publicar(b); await definir(b, true, a)
    await publicar(c)
    expect(await activo()).toBe(b)
    expect(await pendiente(c)).toMatchObject({ requiere_confirmacion: true })
    await definir(c, true, b)
    expect(await activo()).toBe(c)
    expect(await pendiente(c)).toBeUndefined()
  })
  it('despublicar, eliminar o dejar de ser especial limpia la selección, y republicar no la recupera', async () => {
    await definir(a, true); await despublicar(a)
    expect(await activo()).toBeNull()
    await publicar(a)
    expect(await activo()).toBeNull()
    await definir(a, true); await own(`update sala_posts set article_format = 'standard' where id = '${a}'`)
    expect(await activo()).toBeNull()
    await publicar(b); await definir(b, true); await own(`delete from sala_posts where id = '${b}'`)
    expect(await activo()).toBeNull()
  })
  it('una columna normal, otra cuenta o el público no pueden activarla', async () => {
    const normal = await crear('normal', 'standard')
    await expect(definir(normal, true)).rejects.toThrow(/Solo un Especial/)
    await expect(q('authenticated', IDS.other, sql(a, true))).rejects.toThrow(/permiso/)
    await expect(q('anon', null, sql(a, true))).rejects.toThrow(/denied/)
    await expect(q('anon', null, 'select * from sala_portada_especial')).rejects.toThrow(/denied/)
    await expect(own(`update sala_portada_especial set post_id = '${a}'`)).rejects.toThrow(/denied/)
    await definir(b, true)
    expect(await q('authenticated', IDS.other, 'select * from sala_portada_pendiente')).toHaveLength(0)
  })
  it('la reversión deja publicar como antes', async () => {
    await definir(a, true)
    await db.exec(readFileSync(new URL('../supabase/rollback/20261230000000_franja_portada.sql', import.meta.url), 'utf8'))
    await publicar(b)
    expect(await root(`select id from sala_posts where published_at is not null`)).toHaveLength(2)
  })
})
