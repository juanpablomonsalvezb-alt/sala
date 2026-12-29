import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Colores, Figura } from './startups-seguidas-shared'

// Todo el admin usa la sesión de la persona (no la clave de servicio): así la base
// de datos vuelve a comprobar con sus políticas que sea administradora.
export async function requireAdminStartups() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/entrar?next=/dashboard/admin/startups')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const { data: esAdmin } = await db.rpc('sala_es_admin')
  if (esAdmin !== true) redirect('/dashboard')
  return { user, db }
}

export type FilaAdmin = {
  slug: string
  semillero_id: string | null
  orden: number
  visible: boolean
  nombre: string
  pais: string
  sector: string
  descripcion: string
  dato_destacado: string
  logo_url: string | null
  preview_url: string | null
  sitio_url: string | null
  ficha_path: string | null
  historia_path: string | null
  figura: Figura
  colores: Colores
  updated_at: string
}

export type Semillero = {
  id: string
  slug: string | null
  name: string
  country_name: string
  website_url: string | null
  tagline: string
  logo_url: string | null
  is_active: boolean
  startup_id: string | null
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function leerStartups(db: any) {
  const { data, error } = await db.from('sala_startups_seguidas').select('*').order('orden').order('nombre')
  if (error) throw new Error(error.message)
  const filas = (data ?? []) as FilaAdmin[]
  const ids = filas.map((f) => f.semillero_id).filter(Boolean)
  const semillero = new Map<string, Semillero>()
  if (ids.length) {
    const { data: s } = await db
      .from('sala_semillero')
      .select('id, slug, name, country_name, website_url, tagline, logo_url, is_active, startup_id')
      .in('id', ids)
    for (const x of (s ?? []) as Semillero[]) semillero.set(x.id, x)
  }
  return { filas, semillero }
}

export const fichaHeredada = (s?: Semillero) => (s?.is_active && s.slug ? `/radar/semillero/${s.slug}` : null)
