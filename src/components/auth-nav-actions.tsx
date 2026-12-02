'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

type SessionState = {
  user: User | null
  creatorSlug: string | null
  isFounder: boolean
  isOfficial: boolean
  loading: boolean
}

/** Sesión actual en el cliente — mantiene las páginas estáticas y solo hidrata el header. */
export function useSessionUser(): SessionState {
  const [state, setState] = useState<SessionState>({ user: null, creatorSlug: null, isFounder: false, isOfficial: false, loading: true })

  useEffect(() => {
    const supabase = createClient()
    let cancelled = false

    async function load(user: User | null) {
      if (!user) {
        if (!cancelled) setState({ user: null, creatorSlug: null, isFounder: false, isOfficial: false, loading: false })
        return
      }
      const [{ data: creator }, { data: founder }] = await Promise.all([
        supabase.from('sala_creators').select('slug, is_official').eq('user_id', user.id).maybeSingle(),
        supabase.from('sala_founder_startups').select('id').eq('owner_user_id', user.id).maybeSingle(),
      ])
      if (!cancelled) {
        setState({
          user,
          creatorSlug: (creator?.slug as string | undefined) ?? null,
          isFounder: !!founder,
          isOfficial: !!(creator as { is_official?: boolean } | null)?.is_official,
          loading: false,
        })
      }
    }

    supabase.auth.getUser().then(({ data }) => load(data.user))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      load(session?.user ?? null)
    })
    return () => {
      cancelled = true
      sub.subscription.unsubscribe()
    }
  }, [])

  return state
}

/** Cierra sesión en el cliente (limpia cookies sb-*) y recarga en el mismo dominio. */
export function SignOutButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const [pending, setPending] = useState(false)
  return (
    <button
      type="button"
      disabled={pending}
      className={className}
      onClick={async () => {
        setPending(true)
        await createClient().auth.signOut()
        window.location.href = '/'
      }}
    >
      {children}
    </button>
  )
}

/** "Tu perfil": la cuenta oficial de Nebbuler va a su dashboard; cualquier otra, a /perfil. */
function profileHref(isOfficial: boolean): string {
  return isOfficial ? '/dashboard' : '/perfil'
}

export function displayName(user: User): string {
  const full = (user.user_metadata?.full_name ?? user.user_metadata?.name) as string | undefined
  return full?.split(' ')[0] || user.email?.split('@')[0] || 'Mi cuenta'
}

/** CTAs del header del home: "Iniciar sesión / Abre tu espacio" o la cuenta del usuario. */
export function HomeAuthActions() {
  const { user, creatorSlug, isFounder, isOfficial, loading } = useSessionUser()

  const linkCls =
    'h-full flex items-center px-3 sm:px-5 text-[11px] sm:text-[12px] font-medium text-[#555] hover:text-[#111] border-l border-[#E0E0E0] transition-colors whitespace-nowrap'
  const ctaCls =
    'h-full flex items-center px-3 sm:px-6 bg-[#FF4F00] text-white text-[11px] sm:text-[12px] font-bold tracking-[0.04em] uppercase hover:bg-[#D43D00] transition-colors whitespace-nowrap'

  if (!loading && user) {
    const avatar = user.user_metadata?.avatar_url as string | undefined
    const spaceHref = creatorSlug ? '/dashboard' : isFounder ? '/fundadores/portal' : '/fundadores/postular'
    const spaceLabel = creatorSlug ? 'Mi espacio' : isFounder ? 'Mi portal' : 'Postular mi startup'
    const spaceShort = creatorSlug ? 'Panel' : isFounder ? 'Portal' : 'Postular'
    return (
      <div className="flex items-center gap-0">
        <SignOutButton className={linkCls}>Salir</SignOutButton>
        <Link href={profileHref(isOfficial)} className={`${linkCls} gap-2`} title={`Tu perfil · ${user.email ?? ''}`}>
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" width={22} height={22} className="rounded-full" referrerPolicy="no-referrer" />
          ) : (
            <span className="w-[22px] h-[22px] rounded-full bg-[#111] text-white text-[10px] font-bold flex items-center justify-center">
              {displayName(user).charAt(0).toUpperCase()}
            </span>
          )}
          <span className="hidden sm:inline">{displayName(user)}</span>
        </Link>
        <Link href={spaceHref} className={ctaCls}>
          <span className="hidden sm:inline">{spaceLabel}</span>
          <span className="sm:hidden">{spaceShort}</span>
        </Link>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-0">
      <Link href="/entrar" className={linkCls}>
        <span className="hidden sm:inline">Iniciar sesión</span>
        <span className="sm:hidden">Entrar</span>
      </Link>
      <Link href="/fundadores/postular" className={ctaCls}>
        <span className="hidden sm:inline">Postular mi startup</span>
        <span className="sm:hidden">Postular</span>
      </Link>
    </div>
  )
}

/** Link único para navs secundarios: "Entrar" o "Mi espacio"/"Mi cuenta". */
export function NavAuthLink({ className }: { className?: string }) {
  const { user, creatorSlug, isFounder, isOfficial, loading } = useSessionUser()
  if (!loading && user) {
    return (
      <Link href={profileHref(isOfficial)} className={className} title={user.email ?? undefined}>
        {creatorSlug ? 'Mi espacio' : isFounder ? 'Mi portal' : displayName(user)}
      </Link>
    )
  }
  return <Link href="/entrar" className={className}>Entrar</Link>
}

/** Aviso en /entrar y /registro cuando ya hay sesión: evita "registrarse" dos veces. */
export function AlreadySignedInNotice() {
  const { user, creatorSlug, loading } = useSessionUser()
  if (loading || !user) return null
  return (
    <div className="mb-8 border border-[#121212] px-5 py-4">
      <p className="font-sans text-[13px] text-[#121212]">
        Ya iniciaste sesión como <strong className="font-semibold break-all">{user.email}</strong>.
      </p>
      <div className="mt-3 flex items-center gap-4">
        <Link
          href={creatorSlug ? '/dashboard' : '/'}
          className="bg-[#121212] text-white font-sans text-[12px] font-medium px-4 py-2 hover:bg-[#333] transition-colors"
        >
          {creatorSlug ? 'Ir a mi espacio →' : 'Continuar →'}
        </Link>
        <SignOutButton className="font-sans text-[12px] text-[#666] underline hover:text-[#121212]">
          Usar otra cuenta
        </SignOutButton>
      </div>
    </div>
  )
}

