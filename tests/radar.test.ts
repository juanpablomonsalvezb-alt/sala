import { beforeAll, describe, expect, it } from 'vitest'
import { IDS, as, createDb } from './db/create-db.mjs'
import {
  EMPTY_DEAL, UNDISCLOSED, cleanUrl, dealError, dealWarnings, formatUsd, parsePaste, parseUsd, toPublicRow,
  type RadarDealInput,
} from '@/lib/radar-shared'

const PASTE = `EMPRESA: Ejemplo
SITIO: ejemplo.com/?utm_source=x&id=7
PAIS: mexico
SECTOR: fintech
ETAPA: serie a
MONTO_USD: 28000000
FECHA_RONDA: 2026-12-20
DESCRIPCION: <img src=x onerror=alert(1)> Pagos: rápidos.
LIDER: Fondo Uno
COINVERSIONISTAS: Fondo Dos; Fondo Tres
VALORIZACION_POST_USD: 350000000
PARTICIPACION_VENDIDA: 8
PARTICIPACION_FUNDADORES:
DESTINO: Abrir Colombia.
FUENTE_TITULO: Ejemplo levanta capital
FUENTE_MEDIO: Diario
FUENTE_URL: http://diario.cl/nota?fbclid=abc
FUENTE_FECHA: 2026-12-20
ETIQUETAS: pagos, b2b
NOTAS: primera línea
segunda línea`

const full = (): RadarDealInput => ({ ...EMPTY_DEAL, ...parsePaste(PASTE).values })

describe('enlaces', () => {
  it('agrega https y quita el seguimiento sin tocar el resto', () => {
    expect(cleanUrl('cadoma.com.br')).toBe('https://cadoma.com.br/')
    expect(cleanUrl('http://a.com/x?utm_source=y&utm_medium=z&id=1#s')).toBe('https://a.com/x?id=1#s')
    expect(cleanUrl('//a.com')).toBe('https://a.com/')
    expect(cleanUrl('')).toBe('')
  })
  it('rechaza lo que no es un enlace web', () => {
    for (const bad of ['javascript:alert(1)', 'mailto:a@b.com', 'data:text/html,x', 'sin espacio.com aquí', 'localhost']) {
      expect(cleanUrl(bad)).toBeNull()
    }
  })
})

describe('pegar ronda', () => {
  it('lee el formato completo', () => {
    const { values, issues } = parsePaste(PASTE)
    expect(issues).toEqual([])
    expect(values).toMatchObject({
      startupName: 'Ejemplo', websiteUrl: 'https://ejemplo.com/?id=7', countryName: 'México', flagEmoji: '🇲🇽',
      sector: 'Fintech', stage: 'Serie A', amountUsd: '28000000', sourceUrl: 'https://diario.cl/nota',
      notes: 'primera línea\nsegunda línea',
    })
    expect(values.description).toBe('<img src=x onerror=alert(1)> Pagos: rápidos.') // texto, sin interpretar
    expect(values).not.toHaveProperty('foundersStakePct') // vacío queda vacío
  })
  it('marca lo que no coincide y no supone nada', () => {
    const { values, issues } = parsePaste('PAIS: Narnia\nSECTOR: Cripto\nETAPA: Ronda puente\nMONTO_USD: 28M\nFECHA_RONDA: 2026-02-30')
    expect(values).toEqual({})
    expect(issues.map((i) => i.field)).toEqual(['countryName', 'sector', 'stage', 'amountUsd', 'announcedOn'])
  })
  it('admite No revelado y separadores de miles', () => {
    expect(parsePaste('MONTO_USD: No revelado').values).toEqual({ amountUndisclosed: true })
    expect(parseUsd('28.000.000')).toBe(28000000)
    expect(parseUsd('2.5')).toBeNull()
  })
})

describe('avisos y obligatorios', () => {
  it('avisa de repetida, fecha y participación', () => {
    const others = [{ id: 'a', startupName: 'ejemplo', announcedOn: '2026-12-01' }]
    expect(dealWarnings(full(), others, null, '2026-12-30')).toEqual([expect.stringContaining('repetida')])
    expect(dealWarnings(full(), others, 'a', '2026-12-30')).toEqual([])
    expect(dealWarnings(full(), [], null, '2026-12-19')).toEqual(['La fecha de la ronda es futura.'])
    expect(dealWarnings(full(), [], null, '2027-02-01')[0]).toContain('más de 30')
    expect(dealWarnings({ ...full(), stakeSoldPct: '20' }, [], null, '2026-12-30')[0]).toContain('8.0%')
  })
  it('exige la fuente solo en rondas nuevas', () => {
    expect(dealError(full(), true)).toBeNull()
    const old = { ...EMPTY_DEAL, startupName: 'Vieja', countryName: 'Chile', amountLabel: 'US$2M', announcedOn: '2026-10-01', stage: 'pre Serie A' }
    expect(dealError(old, false)).toBeNull()
    expect(dealError(old, true)).not.toBeNull()
    expect(dealError({ ...full(), sourceUrl: '' }, true)).toContain('fuente')
    expect(dealError({ ...full(), amountUsd: '' }, true)).toContain('monto')
  })
  it('arma el monto visible', () => {
    expect([28000000, 2600000, 177000, 999999].map(formatUsd)).toEqual(['US$28M', 'US$2.6M', 'US$177K', 'US$1M'])
    expect(toPublicRow({ ...full(), amountUndisclosed: true })).toMatchObject({ amount_label: UNDISCLOSED, amount_usd: null })
    expect(toPublicRow({ ...full(), amountUsd: '', amountLabel: 'US$9M' }).amount_label).toBe('US$9M')
  })
  it('las filas públicas no llevan nada interno', () => {
    expect(Object.keys(toPublicRow(full())).filter((k) => /^(tags|notes|consulted|source2)/.test(k))).toEqual([])
  })
})

describe('permisos en la base', () => {
  let db: Awaited<ReturnType<typeof createDb>>
  const q = async (role: string, user: string | null, sql: string) =>
    ((await as(db, role, user, (tx: { query: (s: string) => Promise<{ rows: unknown[] }> }) => tx.query(sql))) as { rows: unknown[] }).rows

  beforeAll(async () => {
    db = await createDb()
    await q('authenticated', IDS.official, `insert into sala_radar_deals (country_name, amount_label, startup_name, stage, is_active)
      values ('Chile', 'US$1M', 'Visible', 'Seed', true), ('Chile', 'US$1M', 'Oculta', 'Seed', false)`)
    await q('authenticated', IDS.official, `insert into sala_radar_deals_internal (deal_id, notes) select id, 'secreto' from sala_radar_deals`)
  }, 60_000)

  it('el público no lee lo interno ni las rondas ocultas', async () => {
    await expect(q('anon', null, 'select * from sala_radar_deals_internal')).rejects.toThrow(/permission denied/)
    expect(await q('anon', null, 'select startup_name from sala_radar_deals')).toEqual([{ startup_name: 'Visible' }])
  })
  it('otra cuenta con sesión tampoco', async () => {
    expect(await q('authenticated', IDS.other, 'select * from sala_radar_deals_internal')).toEqual([])
    expect(await q('authenticated', IDS.other, 'select startup_name from sala_radar_deals')).toHaveLength(1)
    await expect(q('authenticated', IDS.other, `insert into sala_radar_deals_internal (deal_id) select id from sala_radar_deals limit 1`)).rejects.toThrow()
  })
  it('la cuenta oficial lee todo', async () => {
    expect(await q('authenticated', IDS.official, 'select * from sala_radar_deals_internal')).toHaveLength(2)
    expect(await q('authenticated', IDS.official, 'select * from sala_radar_deals')).toHaveLength(2)
  })
})
