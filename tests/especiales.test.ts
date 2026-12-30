import { describe, expect, it } from 'vitest'
import { EMPTY_BLOCK, contentToHtml, coverAssetId, emptyContent, hasPending, parseContent, specialIssues, type Block } from '../src/lib/special/content'
import { formatDate } from '../src/lib/special/format'
import { rich } from '../src/lib/special/rich'
import { decryptToken, encryptToken, hashToken, isToken, linkStatus, newToken } from '../src/lib/preview/token'
import { validateColumn, type ColumnDraft } from '../src/lib/column-rules'

const withBlock = () => {
  const c = emptyContent()
  c.blocks = [{ id: 'texto', type: 'text', data: { ...EMPTY_BLOCK.text(), body: '<p>Hola</p>' } }]
  return c
}

describe('contenido especial', () => {
  it('acepta un contenido válido y deriva su texto', () => {
    expect(parseContent(withBlock())?.blocks).toHaveLength(1)
    expect(contentToHtml(withBlock())).toContain('Hola')
  })
  it('rechaza tipos desconocidos, ids inseguros y formas ajenas', () => {
    expect(parseContent(null)).toBeNull()
    expect(parseContent({ ...withBlock(), blocks: [{ id: 'a', type: 'script', data: {} }] })).toBeNull()
    expect(parseContent({ ...withBlock(), blocks: [{ ...withBlock().blocks[0], id: '"><img>' }] })).toBeNull()
  })
  it('al mostrarlo se eliminan scripts, eventos y enlaces peligrosos', () => {
    const out = rich('<p onclick="x()">A<script>x()</script><img src=x onerror=x()><a href="javascript:x()">b</a><a href="https://a.test">c</a></p>')
    expect(out).not.toMatch(/onclick|onerror|<script|<img|javascript:/)
    expect(out).toContain('href="https://a.test" rel="noopener noreferrer"')
  })
  it('una fecha escrita a mano no rompe la página', () => {
    expect(formatDate('2026-12-21')).toMatch(/21 de diciembre de 2026/)
    expect(formatDate('marzo de 2026')).toBe('marzo de 2026')
    expect(formatDate('uno|dos!')).toBe('uno|dos!')
  })
  it('un especial sin contenido tiene pendientes', () => {
    expect(specialIssues(emptyContent(), []).length).toBeGreaterThan(0)
  })
})

describe('pendientes editoriales y bloques de reportaje', () => {
  const add = (...blocks: Block[]) => { const c = withBlock(); c.blocks.push(...blocks); return c }
  const note: Block = { id: 'nota', type: 'note', data: { heading: 'Modelo propio', body: 'Falta precisar qué entrenaron.' } }
  const chart = (items: { label: string; value: number; highlight: boolean }[]): Block =>
    ({ id: 'grafico', type: 'chart', data: { ...EMPTY_BLOCK.chart(), note: 'Fuente · RIBA', items } })
  it('una nota pendiente bloquea la publicación y no llega al extracto ni al RSS', () => {
    const c = parseContent(add(note))!
    expect(c.blocks.at(-1)?.type).toBe('note')
    expect(specialIssues(c, []).join(' ')).toMatch(/pendiente editorial sin resolver en el bloque 2/)
    expect(contentToHtml(c)).not.toContain('entrenaron')
  })
  it('[CONFIRMAR] bloquea desde un bloque, el cierre o los datos de la columna', () => {
    const texto = withBlock(); (texto.blocks[0].data as { body: string }).body = '<p>Creció [<strong>Confirmar</strong>] mucho</p>'
    expect(specialIssues(texto, []).join(' ')).toMatch(/\[CONFIRMAR\] en el bloque 1/)
    const cierre = withBlock(); cierre.settings.closing = '[CONFIRMAR: fecha]'
    expect(specialIssues(cierre, []).join(' ')).toMatch(/cierre/)
    expect(specialIssues(withBlock(), [], { fields: ['Título', ['bien', '[confirmar]']] }).join(' ')).toMatch(/datos de la columna/)
    expect(hasPending('Hay que confirmar la fecha')).toBe(false)
  })
  it('la portada privada exige permiso; una portada normal no', () => {
    const id = '11111111-1111-4111-8111-111111111111'
    const coverUrl = `/especiales/media/${id}`
    expect(coverAssetId(coverUrl)).toBe(id)
    expect(coverAssetId('https://ejemplo.test/a.jpg')).toBeNull()
    const issues = (permission: 'pendiente' | 'autorizada') => specialIssues(withBlock(), [{ id, credit: 'X', permission }], { coverUrl }).join(' ')
    expect(issues('pendiente')).toMatch(/permiso de la portada/)
    expect(issues('autorizada')).not.toMatch(/portada/)
    expect(specialIssues(withBlock(), [], { coverUrl: 'https://ejemplo.test/a.jpg' }).join(' ')).not.toMatch(/portada/)
  })
  it('el gráfico guarda números y exige datos dentro de la escala', () => {
    const ok = [{ label: '2025', value: 59, highlight: false }, { label: '2026', value: 74, highlight: true }]
    expect(parseContent(add(chart(ok)))!.blocks[1].data).toMatchObject({ items: ok })
    expect(specialIssues(add(chart(ok)), []).join(' ')).not.toMatch(/gráfico/)
    expect(specialIssues(add(chart([{ ...ok[0], value: 140 }, ok[1]])), []).join(' ')).toMatch(/dentro de la escala/)
  })
  it('un especial guardado antes de estos bloques sigue siendo válido', () => {
    const old = { ...withBlock(), blocks: [{ id: 's', type: 'stats', data: { items: [] } }, { id: 'q', type: 'quote', data: { kind: 'cita', text: 'a', name: 'b' } }] }
    expect(parseContent(old)?.blocks[0].data).toMatchObject({ variant: 'lineas' })
  })
})

describe('tokens de vista previa', () => {
  const secret = Buffer.alloc(32, 7).toString('base64')
  it('son aleatorios, de 32 bytes, y se guardan como hash y cifrados', async () => {
    const token = newToken()
    expect(isToken(token)).toBe(true)
    expect(Buffer.from(token, 'base64url')).toHaveLength(32)
    expect(newToken()).not.toBe(token)
    expect(await hashToken(token)).toMatch(/^[0-9a-f]{64}$/)
    const stored = await encryptToken(token, secret)
    expect(stored).not.toContain(token)
    expect(await decryptToken(stored, secret)).toBe(token)
    await expect(decryptToken(stored, Buffer.alloc(32, 8).toString('base64'))).rejects.toThrow()
  })
  it('distingue activo, vencido y revocado', () => {
    const link = { id: 'l', post_id: 'p', expires_at: '2026-01-08T00:00:00Z', revoked_at: null }
    expect(linkStatus(link, Date.parse('2026-01-07T00:00:00Z'))).toBe('activo')
    expect(linkStatus(link, Date.parse('2026-01-08T00:00:00Z'))).toBe('vencido')
    expect(linkStatus({ ...link, revoked_at: '2026-01-02T00:00:00Z' })).toBe('revocado')
  })
})

describe('fuentes propias', () => {
  const draft: ColumnDraft = {
    title: '', subtitle: '', coverImageUrl: '', coverAlt: '', summary: ['', '', ''], columnKind: 'analisis',
    factDate: '', factDateConfirmed: false, country: '', sectorMain: '', sectorsExtra: [], stage: '', sources: [], mentions: [],
  }
  const sourceIssues = (sources: ColumnDraft['sources']) =>
    validateColumn({ ...draft, sources }).filter((i) => i.field === 'sources').map((i) => i.message).join(' ')
  const own = { title: 'Entrevista', url: '', date: '2026-12-21', kind: 'primaria', isOwn: true, internalRef: 'nota' }
  const base = (over: object) => [{ ...own, ...over }] as unknown as ColumnDraft['sources']
  it('no exige URL pero sí referencia interna', () => {
    expect(sourceIssues(base({}))).not.toMatch(/URL|referencia interna/i)
    expect(sourceIssues(base({ internalRef: '' }))).toMatch(/referencia interna/)
  })
  it('una fuente externa sigue exigiendo URL', () => {
    expect(sourceIssues(base({ isOwn: false }))).toMatch(/URL|https|enlace|dirección/i)
  })
})
