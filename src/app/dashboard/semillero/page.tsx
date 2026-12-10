import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SemilleroAdminClient from './_client'

export default async function SemilleroAdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/entrar')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const { data: creator } = await db.from('sala_creators').select('is_official').eq('user_id', user.id).maybeSingle()
  if (!creator?.is_official) redirect('/dashboard')

  const { data: projects } = await db
    .from('sala_semillero')
    .select('id, name, tagline, country_name, flag_emoji, stage, sector, founder_name, milestone, website_url, linkedin_url, logo_url, sort_order, is_active, slug, problem, solution, founders, looking_for, metrics, cover_url, badges, is_featured, startup_id')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })

  return <SemilleroAdminClient initialProjects={projects ?? []} />
}
