import { describe, it, expect } from 'vitest'
import { validateColumn, isBlockedDomain, type ColumnDraft } from '../src/lib/column-rules'

const today = new Date(2026, 11, 21)
const ok: ColumnDraft = {
  title: 'Una ronda importante',
  subtitle: 'Una bajada suficientemente larga para pasar la regla de cuarenta caracteres.',
  coverImageUrl: 'https://x.com/a.jpg',
  coverAlt: 'Foto del equipo',
  summary: ['Pasó algo.', 'Importa por esto.', 'Mira esto ahora.'],
  columnKind: 'analisis',
  factDate: '2026-12-18',
  factDateConfirmed: false,
  country: 'Chile',
  sectorMain: 'Fintech',
  sectorsExtra: [],
  stage: 'Semilla',
  sources: [
    { title: 'Comunicado', publisher: 'Empresa', url: 'https://empresa.com/prensa', sourceDate: '', kind: 'primaria' },
    { title: 'Nota', publisher: 'Diario', url: 'https://diario.cl/nota', sourceDate: '', kind: 'prensa' },
  ],
  mentions: [{ name: 'Empresa', websiteUrl: 'https://empresa.com' }],
}

describe('validateColumn', () => {
  it('acepta una columna completa', () => expect(validateColumn(ok, today)).toEqual([]))

  const cases: [string, Partial<ColumnDraft>, string][] = [
    ['título', { title: '' }, 'title'],
    ['bajada vacía', { subtitle: '' }, 'subtitle'],
    ['bajada corta', { subtitle: 'corta' }, 'subtitle'],
    ['portada', { coverImageUrl: '' }, 'cover'],
    ['alt', { coverAlt: ' ' }, 'coverAlt'],
    ['resumen con 2 frases', { summary: ['a', 'b', ''] }, 'summary'],
    ['resumen largo', { summary: ['a', 'b', 'x'.repeat(141)] }, 'summary'],
    ['fecha del hecho', { factDate: '' }, 'factDate'],
    ['hecho antiguo sin confirmar', { factDate: '2026-11-01' }, 'factDate'],
    ['sector', { sectorMain: '' }, 'sector'],
    ['una sola fuente', { sources: ok.sources.slice(0, 1) }, 'sources'],
  ]
  for (const [name, patch, field] of cases) {
    it(`bloquea si falta: ${name}`, () => {
      const issues = validateColumn({ ...ok, ...patch }, today)
      expect(issues.some((i) => i.field === field)).toBe(true)
    })
  }

  it('hecho antiguo pasa si se confirma vigencia', () =>
    expect(validateColumn({ ...ok, factDate: '2026-11-01', factDateConfirmed: true }, today)).toEqual([]))
  it('país y mencionados son opcionales', () => {
    expect(validateColumn({ ...ok, country: '', mentions: [] }, today)).toEqual([])
    expect(validateColumn({ ...ok, mentions: [{ name: 'X', websiteUrl: null }] }, today)).toEqual([])
  })
  it('un país fuera de la lista no pasa', () =>
    expect(validateColumn({ ...ok, country: 'Narnia' }, today).some((i) => i.field === 'country')).toBe(true))
  it('la etapa es opcional', () => {
    expect(validateColumn({ ...ok, stage: '' }, today)).toEqual([])
    expect(validateColumn({ ...ok, stage: 'Semilla' }, today)).toEqual([])
  })
  it('una etapa fuera de la lista no pasa', () =>
    expect(validateColumn({ ...ok, stage: 'Inventada' }, today).some((i) => i.field === 'stage')).toBe(true))
  it('solo fuentes declaradas no publica', () => {
    const s = ok.sources.map((x) => ({ ...x, kind: 'declarado' as const }))
    expect(validateColumn({ ...ok, sources: s }, today).some((i) => /declarado/.test(i.message))).toBe(true)
  })
  it('dominio no permitido bloquea con el mensaje de política', () => {
    const s = [{ ...ok.sources[0], url: 'https://www.ecosistemastartup.com/x' }, ok.sources[1]]
    expect(validateColumn({ ...ok, sources: s }, today).some((i) => i.message.includes('Fuente no permitida por política editorial'))).toBe(true)
    expect(isBlockedDomain('https://blog.descubre.vc/a')).toBe(true)
    expect(isBlockedDomain('https://empresa.com')).toBe(false)
  })
  it('URL duplicada bloquea', () => {
    const s = [ok.sources[0], { ...ok.sources[1], url: 'https://empresa.com/prensa/' }]
    expect(validateColumn({ ...ok, sources: s }, today).some((i) => /repetida/.test(i.message))).toBe(true)
  })
})
