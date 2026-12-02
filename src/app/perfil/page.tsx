import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import PerfilForm from './_components/PerfilForm'

export default async function PerfilPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/entrar?next=/perfil')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: profile } = await (supabase.from('sala_profiles') as any)
    .select('full_name, avatar_url')
    .eq('id', user.id)
    .maybeSingle()

  const linkedinLinked = (user.identities ?? []).some((i) => i.provider === 'linkedin_oidc')

  return (
    <PerfilForm
      email={user.email ?? ''}
      fullName={(profile?.full_name as string | null) ?? ''}
      avatarUrl={(profile?.avatar_url as string | null) ?? null}
      linkedinLinked={linkedinLinked}
    />
  )
}
