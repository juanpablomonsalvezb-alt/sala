'use server'

import { revalidatePath } from 'next/cache'
import { requireOfficial } from '@/lib/fundadores/server'
import { cleanLinks } from '@/lib/founder-server'

export type SaveResult = { ok?: boolean; error?: string }

function str(fd: FormData, key: string, max: number) {
  return String(fd.get(key) ?? '').trim().slice(0, max)
}

function isOwnMediaUrl(value: string) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  return !!base && value.startsWith(`${base}/storage/v1/object/public/media/`)
}

export async function saveFounderProfile(_prev: SaveResult, fd: FormData): Promise<SaveResult> {
  const { admin } = await requireOfficial()

  const photo = str(fd, 'photo_url', 500)
  if (photo && !isOwnMediaUrl(photo)) return { error: 'La foto no es válida. Súbela de nuevo.' }
  const email = str(fd, 'email', 120)
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'El correo no parece válido.' }

  let rawLinks: unknown = []
  try { rawLinks = JSON.parse(str(fd, 'links', 4000) || '[]') } catch { /* se ignora */ }
  const links = cleanLinks(rawLinks)

  const bio = str(fd, 'bio', 1200)
  const shortBio = str(fd, 'short_bio', 300)
  if (!bio || !shortBio) return { error: 'La biografía y la bio corta no pueden quedar vacías.' }

  const { error } = await admin.from('sala_founder_profile').upsert({
    id: 1,
    role: str(fd, 'role', 80) || null,
    location: str(fd, 'location', 80) || null,
    short_bio: shortBio,
    bio,
    photo_url: photo || null,
    email: email || null,
    links,
    updated_at: new Date().toISOString(),
  })
  if (error) {
    console.error('[founder-profile] save', error.message)
    return { error: 'No se pudo guardar. ¿Ya ejecutaste la migración de la tabla?' }
  }

  for (const p of ['/autor/sebastian-monsalvez', '/sobre', '/prensa', '/']) revalidatePath(p)
  revalidatePath('/[creator]/[post]', 'page')
  return { ok: true }
}
