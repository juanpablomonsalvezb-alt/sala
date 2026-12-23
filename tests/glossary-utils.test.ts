import { describe, expect, it } from 'vitest'
import { GLOSSARY, slugifyTerm } from '../src/lib/glossary'
import { getTermBySlug, indexableTerms, isIndexable, pageHeading, publicTerms, relatedTerms } from '../src/lib/glossary-utils'

describe('glosario', () => {
  it('los slugs son únicos', () => {
    const slugs = GLOSSARY.map((t) => slugifyTerm(t.term))
    expect(new Set(slugs).size).toBe(slugs.length)
  })
  it('un borrador no es público ni indexable', () => {
    const d = GLOSSARY.find((t) => t.status === 'borrador')!
    expect(getTermBySlug(slugifyTerm(d.term))).toBeNull()
    expect(isIndexable(d)).toBe(false)
  })
  it('un término corto es público pero no indexable', () => {
    const t = getTermBySlug('runway')!
    expect(t).toBeTruthy()
    expect(isIndexable(t)).toBe(false)
  })
  it('un término con 120+ palabras es indexable', () => {
    const t = { term: 'X', category: 'Métricas' as const, def: 'a '.repeat(50), explanation: 'b '.repeat(80) }
    expect(isIndexable(t)).toBe(true)
  })
  it('no hay indexables mientras no se amplíen los textos', () => expect(indexableTerms().length).toBe(0))
  it('título singular y plural', () => {
    expect(pageHeading({ term: 'Runway', category: 'Métricas', def: 'x' })).toBe('Qué es Runway')
    expect(pageHeading({ term: 'Unit economics', category: 'Métricas', def: 'x' })).toBe('Qué son Unit economics')
  })
  it('relacionados existen y no incluyen al propio término', () => {
    for (const t of publicTerms()) {
      const r = relatedTerms(t)
      expect(r.every((x) => x.term !== t.term)).toBe(true)
    }
  })
})
