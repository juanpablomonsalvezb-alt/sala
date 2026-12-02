'use server'

import { createClient } from '@/lib/supabase/server'

export async function updateProfileName(fullName: string): Promise<{ error: string } | { ok: true }> {
  const name = fullName.trim()
  if (name.length < 2 || name.length > 120) {
    return { error: 'El nombre debe tener entre 2 y 120 caracteres.' }
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'No hay sesión activa.' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase.from('sala_profiles') as any)
    .update({ full_name: name })
    .eq('id', user.id)

  if (error) {
    console.error('[updateProfileName] update error:', error.message)
    return { error: 'No se pudo guardar. Inténtalo de nuevo.' }
  }

  return { ok: true }
}
