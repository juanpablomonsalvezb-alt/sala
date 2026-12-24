import { GLOSSARY, slugifyTerm, type GlossaryTerm } from './glossary'

// Mínimo de palabras (definición corta + explicación) para que una página de
// término se indexe. Debajo de esto la página existe pero va en noindex y fuera
// del sitemap: así no se repite el SEO de contenido delgado.
export const MIN_INDEXABLE_WORDS = 120

// Términos cuyo nombre es plural ("Qué son…").
const PLURAL = new Set(['Unit economics', 'Fondos no dilutivos', 'Use of funds', 'Serie C y posteriores', 'Pre-money y post-money'])

export type TermWithSlug = GlossaryTerm & { slug: string }

export function countWords(text: string | undefined): number {
  return (text ?? '').trim().split(/\s+/).filter(Boolean).length
}

export function termWords(t: GlossaryTerm): number {
  return countWords(t.def) + countWords(t.explanation)
}

export function isPublished(t: GlossaryTerm): boolean {
  return t.status !== 'borrador' && countWords(t.def) > 0
}

export function isIndexable(t: GlossaryTerm): boolean {
  return isPublished(t) && termWords(t) >= MIN_INDEXABLE_WORDS
}

export function isPlural(t: GlossaryTerm): boolean {
  return PLURAL.has(t.term)
}

export function pageHeading(t: GlossaryTerm): string {
  return `${isPlural(t) ? 'Qué son' : 'Qué es'} ${t.term}`
}

const withSlug = (t: GlossaryTerm): TermWithSlug => ({ ...t, slug: slugifyTerm(t.term) })

export function publicTerms(): TermWithSlug[] {
  return GLOSSARY.filter(isPublished).map(withSlug)
}

export function indexableTerms(): TermWithSlug[] {
  return GLOSSARY.filter(isIndexable).map(withSlug)
}

export function getTermBySlug(slug: string): TermWithSlug | null {
  return publicTerms().find((t) => t.slug === slug) ?? null
}

export function relatedTerms(t: GlossaryTerm, max = 6): TermWithSlug[] {
  const pub = new Map(publicTerms().map((x) => [x.term, x]))
  const out: TermWithSlug[] = []
  for (const name of t.related ?? []) {
    const r = pub.get(name)
    if (r && r.term !== t.term && !out.includes(r)) out.push(r)
  }
  // Completa hasta 3 con términos de la misma categoría.
  if (out.length < 3) {
    for (const r of pub.values()) {
      if (out.length >= 3) break
      if (r.term !== t.term && r.category === t.category && !out.includes(r)) out.push(r)
    }
  }
  return out.slice(0, max)
}
