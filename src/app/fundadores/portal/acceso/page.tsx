import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Acceso a Nebbuler Fundadores',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

// Reclama la invitación del equipo. El token de un solo uso llega por correo;
// si no hay sesión, se inicia y se vuelve aquí con el token intacto.
export default async function AccesoPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    const back = token ? `/fundadores/portal/acceso?token=${encodeURIComponent(token)}` : '/fundadores/portal'
    redirect(`/entrar?next=${encodeURIComponent(back)}`)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any

  const { data: existing } = await db
    .from('sala_founder_startups')
    .select('id')
    .eq('owner_user_id', user.id)
    .maybeSingle()
  if (existing) redirect('/fundadores/portal')

  let invalid = false
  if (token && /^[A-Za-z0-9_-]{20,128}$/.test(token)) {
    const { data: claimed, error } = await db.rpc('sala_claim_founder_invite', { p_token: token })
    if (!error && claimed) redirect('/fundadores/portal')
    invalid = true
  } else if (token) {
    invalid = true
  }

  return (
    <main className="min-h-screen bg-[#F4F3F0] text-[#14161A] font-sans grid place-items-center px-4">
      <div className="w-full max-w-[460px] rounded-lg border border-[#E4E1DA] bg-white p-8 shadow-[0_1px_2px_rgba(16,18,21,0.04)] flex flex-col gap-4">
        <div>
          <p className="font-serif font-bold text-[17px] tracking-[0.06em]">NEBBULER</p>
          <p className="text-[10px] tracking-[0.2em] font-medium text-[#9A7B3F] mt-1">FUNDADORES · PORTAL PRIVADO</p>
        </div>
        <h1 className="font-serif font-bold text-[24px] leading-tight">
          {invalid ? 'Esta invitación no es válida' : 'El portal es solo por invitación'}
        </h1>
        <p className="text-[14px] text-[#5B6068]">
          {invalid
            ? 'El link ya se usó, venció o está incompleto. Escríbenos y te enviamos uno nuevo.'
            : 'Las startups que el equipo de Nebbuler selecciona reciben un correo con su acceso. Si aún no postulaste, puedes hacerlo y te respondemos en 72 horas.'}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/fundadores/postular" className="inline-flex rounded-md bg-[#14161A] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#FF4F00]">Postular mi startup</Link>
          <Link href="/" className="inline-flex rounded-md border border-[#D9D5CC] px-4 py-2.5 text-[14px] font-semibold hover:border-[#14161A]">Volver al sitio</Link>
        </div>
      </div>
    </main>
  )
}
