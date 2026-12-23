import { describe, expect, it } from 'vitest'
import { GLOSSARY, slugifyTerm } from '../src/lib/glossary'
import { isPublished, termWords, getTermBySlug, indexableTerms, isIndexable, pageHeading, publicTerms, relatedTerms } from '../src/lib/glossary-utils'

describe('glosario', () => {
  it('los slugs son únicos', () => {
    const slugs = GLOSSARY.map((t) => slugifyTerm(t.term))
    expect(new Set(slugs).size).toBe(slugs.length)
  })
  it('un borrador no es público ni indexable', () => {
    const d = { term: 'Borrador de prueba', category: 'Métricas' as const, def: 'a '.repeat(200), status: 'borrador' as const }
    expect(isPublished(d)).toBe(false)
    expect(isIndexable(d)).toBe(false)
  })
  it('un término corto es público pero no indexable', () => {
    const t = getTermBySlug('mvp')!
    expect(t).toBeTruthy()
    expect(isIndexable(t)).toBe(false)
  })
  it('un término con 120+ palabras es indexable', () => {
    const t = { term: 'X', category: 'Métricas' as const, def: 'a '.repeat(50), explanation: 'b '.repeat(80) }
    expect(isIndexable(t)).toBe(true)
  })
  it('solo los 7 términos de valoración son indexables por ahora', () => expect(indexableTerms().map((t) => t.slug).sort()).toEqual(['ebit','ebitda','enterprise-value-ev','equity-value','ev-ebit','ev-ebitda','multiplo-de-valoracion']))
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
  it('los términos con explicación están completos y sus relacionados existen', () => {
    const names = new Set(GLOSSARY.map((t) => t.term))
    const drafts = GLOSSARY.filter((t) => t.explanation) // tandas 1 y 2
    expect(drafts.length).toBe(14)
    for (const d of drafts) {
      expect(d.explanation && d.formula && d.example).toBeTruthy()
      expect(termWords(d)).toBeGreaterThanOrEqual(120)
      for (const r of d.related ?? []) expect(names.has(r)).toBe(true)
    }
  })
})
