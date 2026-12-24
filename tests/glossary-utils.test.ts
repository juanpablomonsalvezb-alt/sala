import { describe, expect, it } from 'vitest'
import { GLOSSARY, slugifyTerm } from '../src/lib/glossary'
import { countWords, isPublished, termWords, getTermBySlug, indexableTerms, isIndexable, pageHeading, publicTerms, relatedTerms } from '../src/lib/glossary-utils'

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
  it('son indexables las tandas 1, 2 y 3', () => expect(indexableTerms().map((t) => t.slug).sort()).toEqual(['arr','burn-rate','cac','cap-table','churn','dilucion','due-diligence','ebit','ebitda','enterprise-value-ev','equity-value','ev-ebit','ev-ebitda','ltv','mrr','multiplo-de-valoracion','nota-convertible','pre-money-y-post-money','preferencia-de-liquidacion','ronda-puente','runway','safe','term-sheet','valuation-cap']))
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
    const drafts = GLOSSARY.filter((t) => t.explanation)
    expect(drafts.length).toBe(24)
    for (const d of drafts) {
      expect(d.explanation && d.example).toBeTruthy()
      if (d.term !== 'Due diligence') expect(d.formula).toBeTruthy() // no lleva fórmula
      expect(termWords(d)).toBeGreaterThanOrEqual(120)
      for (const r of d.related ?? []) expect(names.has(r)).toBe(true)
    }
  })
  it('la tanda 2 está aprobada: explicación completa y relacionados existentes', () => {
    const names = new Set(GLOSSARY.map((x) => x.term))
    const tanda2 = ['SAFE', 'Runway', 'ARR', 'Churn', 'Burn rate', 'Cap table', 'Term sheet']
    for (const name of tanda2) {
      const x = GLOSSARY.find((g) => g.term === name)!
      expect(x.proposed).toBeUndefined()
      expect(isIndexable(x)).toBe(true)
      expect(x.formula && x.example).toBeTruthy()
      for (const r of x.related ?? []) expect(names.has(r)).toBe(true)
    }
  })
  it('el texto largo no trae cifras de referencia sin fuente', () => {
    const txt = GLOSSARY.filter((t) => t.explanation).map((t) => `${t.def} ${t.explanation}`).join(' ')
    for (const bad of ['18 y 24', '18 a 24', '2 a 3 %', 'uno o dos millones', 'Lo habitual hoy', 'críticas más comunes', 'Quien invirtió']) expect(txt).not.toContain(bad)
  })
  it('el SAFE aclara que el ejemplo es post-money y que existen versiones pre-money', () => {
    const t = GLOSSARY.find((x) => x.term === 'SAFE')!
    expect(t.example).toContain('post-money')
    expect(t.explanation).toContain('pre-money')
  })
  it('ningún término apunta a las páginas cortas retiradas', () => {
    const all = GLOSSARY.flatMap((t) => t.related ?? [])
    for (const old of ['Pre-money', 'Post-money', 'Cláusula de liquidación']) expect(all).not.toContain(old)
  })
  it('las páginas cortas unificadas ya no existen', () => {
    for (const s of ['pre-money', 'post-money', 'clausula-de-liquidacion']) expect(getTermBySlug(s)).toBeNull()
    expect(getTermBySlug('pre-money-y-post-money')).toBeTruthy()
    expect(getTermBySlug('preferencia-de-liquidacion')).toBeTruthy()
  })
})
