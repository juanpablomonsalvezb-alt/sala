import { redirect } from 'next/navigation'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { getResend } from '@/lib/email'

export type FounderStartup = {
  id: string
  name: string
  founder_name: string | null
  founder_role: string | null
  country: string | null
  stage: string | null
  sector: string | null
  website_url: string | null
  pitch: string | null
  ask: string | null
  logo_url: string | null
  showcase_consent: boolean
}

export const STARTUP_COLUMNS =
  'id, name, founder_name, founder_role, country, stage, sector, website_url, pitch, ask, logo_url, showcase_consent'

// Sesión + startup del fundador. Sin sesión va a /entrar; sin startup, a la página de acceso.
export async function requireFounder() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/entrar?next=/fundadores/portal')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const { data } = await db
    .from('sala_founder_startups')
    .select(STARTUP_COLUMNS)
    .eq('owner_user_id', user.id)
    .maybeSingle()
  if (!data) redirect('/fundadores/portal/acceso')

  return { supabase, db, user, startup: data as FounderStartup }
}

// Solo Nebbuler Oficial. Devuelve el service client para escribir tras verificar.
export async function requireOfficial() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/entrar')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: creator } = await (supabase as any)
    .from('sala_creators')
    .select('is_official')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!creator?.is_official) redirect('/dashboard')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { user, admin: createServiceClient() as any }
}

// Avisa al equipo de algo que hizo un fundador. Si falla, el dato ya está guardado.
export async function notifyTeam(subject: string, lines: string[]) {
  const to = process.env.FOUNDER_APPLICATIONS_NOTIFY_EMAIL
  if (!to || !process.env.RESEND_API_KEY) return
  try {
    await getResend().emails.send({
      from: 'Nebbuler <notificaciones@nebbuler.com>',
      to,
      subject,
      text: lines.join('\n'),
    })
  } catch (err) {
    console.error('[founder-portal] notify failed:', err)
  }
}
