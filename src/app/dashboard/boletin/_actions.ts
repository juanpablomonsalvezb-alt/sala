'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { sendNewsletterDigest, sendNewsletterTest } from '@/lib/newsletter'

interface ActionResult {
  error?: string
  ok?: boolean
  recipients?: number
}

// Mismo patrón que dashboard/radar/_actions.ts — nunca confiar en el
// cliente, revalidar is_official en el servidor en cada acción.
async function requireOfficial() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, email: null }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: creator } = await (supabase as any)
    .from('sala_creators')
    .select('is_official')
    .eq('user_id', user.id)
    .maybeSingle()

  return { ok: !!creator?.is_official, email: user.email ?? null }
}

export async function sendTestDigest(): Promise<ActionResult> {
  const { ok, email } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }
  if (!email) return { error: 'Tu cuenta no tiene un correo asociado.' }

  const result = await sendNewsletterTest(email)
  if (!result.ok) return { error: result.error ?? 'No se pudo enviar la prueba.' }
  return { ok: true }
}

export async function sendRealDigest(): Promise<ActionResult> {
  const { ok } = await requireOfficial()
  if (!ok) return { error: 'No autorizado.' }

  const result = await sendNewsletterDigest()
  if (!result.ok) return { error: result.error ?? 'No se pudo enviar el boletín.' }
  revalidatePath('/dashboard/boletin')
  return { ok: true, recipients: result.recipients }
}
