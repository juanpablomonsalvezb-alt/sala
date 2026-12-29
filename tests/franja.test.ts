import { describe, expect, it } from 'vitest'
import { EMPTY_BLOCK, emptyContent, franjaImages, franjaIssues, parseContent, type AssetInfo } from '../src/lib/special/content'

const asset = (id: string, extra: Partial<AssetInfo> = {}): AssetInfo => ({ id, credit: 'Prueba', permission: 'autorizada', ...extra })
const conCabecera = () => {
  const c = emptyContent()
  c.blocks = [
    { id: 'texto', type: 'text', data: EMPTY_BLOCK.text() },
    { id: 'cabecera', type: 'hero', data: { ...EMPTY_BLOCK.hero(), before: { assetId: 'a', alt: 'x' }, after: { assetId: 'b', alt: 'y' } } },
  ]
  return c
}

describe('imagen de la franja', () => {
  it('usa la comparación de la cabecera sin depender del orden de los bloques', () => {
    expect(franjaImages(conCabecera()).map((r) => r.assetId)).toEqual(['a', 'b'])
    expect(franjaIssues(conCabecera(), [asset('a'), asset('b')])).toEqual([])
  })
  it('admite una sola imagen', () => {
    const c = conCabecera()
    c.settings.franja = { modo: 'imagen', image: { assetId: 'c', alt: '' }, foco: 50 }
    expect(franjaImages(c).map((r) => r.assetId)).toEqual(['c'])
    expect(franjaIssues(c, [asset('c')])).toEqual([])
  })
  it('explica qué falta', () => {
    expect(franjaIssues(emptyContent(), [])).toHaveLength(1)
    expect(franjaIssues(conCabecera(), [asset('a')]).join()).toMatch(/Falta una imagen/)
    expect(franjaIssues(conCabecera(), [asset('a', { credit: ' ' }), asset('b', { permission: 'pendiente' })])).toHaveLength(2)
  })
  it('un especial guardado antes de esta opción sigue siendo válido', () => {
    const viejo = { ...conCabecera(), settings: { navText: 'N', closing: 'C' } }
    expect(parseContent(viejo)?.settings).toEqual({ navText: 'N', closing: 'C', franja: { modo: 'comparacion', image: { assetId: '', alt: '' }, foco: 62 } })
    const raro = { ...conCabecera(), settings: { franja: { modo: 'x', foco: 999 } } }
    expect(parseContent(raro)?.settings.franja).toMatchObject({ modo: 'comparacion', foco: 100 })
  })
})
