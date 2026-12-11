import { cache } from 'react'
import { createServiceClient } from '@/lib/supabase/server'
import { FOUNDER, type FounderData } from '@/lib/founder'

type Row = {
  role: string | null; location: string | null; short_bio: string | null; bio: string | null
  photo_url: string | null; email: string | null; links: unknown
}

export function cleanLinks(raw: unknown): { label: string; url: string }[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((l) => ({ label: String(l?.label ?? '').trim().slice(0, 30), url: String(l?.url ?? '').trim().slice(0, 300) }))
    .filter((l) => l.label && /^https?:\/\//i.test(l.url))
    .slice(0, 8)
}

/** Datos del fundador: lo guardado en el dashboard manda; lo vacío cae en los valores por defecto. */
export const getFounder = cache(async (): Promise<FounderData> => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (createServiceClient() as any).from('sala_founder_profile').select('*').eq('id', 1).maybeSingle()
    const r = data as Row | null
    if (!r) return FOUNDER
    return {
      ...FOUNDER,
      role: r.role || FOUNDER.role,
      location: r.location || FOUNDER.location,
      shortBio: r.short_bio || FOUNDER.shortBio,
      bio: r.bio || FOUNDER.bio,
      photo: r.photo_url || FOUNDER.photo,
      email: r.email || FOUNDER.email,
      links: cleanLinks(r.links),
    }
  } catch {
    return FOUNDER
  }
})
