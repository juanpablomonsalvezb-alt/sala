'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { SignOutButton } from '@/components/auth-nav-actions'
import { NebbulerWordmark } from '@/components/nebbuler-wordmark'
import { updateProfileName } from '../actions'

function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

type Props = {
  email: string
  fullName: string
  avatarUrl: string | null
  linkedinLinked: boolean
}

export default function PerfilForm(props: Props) {
  return (
    <Suspense fallback={null}>
      <PerfilInner {...props} />
    </Suspense>
  )
}

function PerfilInner({ email, fullName, avatarUrl, linkedinLinked }: Props) {
  const searchParams = useSearchParams()
  const justLinked = searchParams.get('linked') === '1'

  const [name, setName] = useState(fullName)
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [linkedinLoading, setLinkedinLoading] = useState(false)
  const [linkedinError, setLinkedinError] = useState<string | null>(null)

  async function handleSave() {
    setSaving(true); setSaveMsg(null); setSaveError(null)
    const result = await updateProfileName(name)
    setSaving(false)
    if ('error' in result) setSaveError(result.error)
    else setSaveMsg('Guardado.')
  }

  async function handleLinkLinkedIn() {
    setLinkedinLoading(true); setLinkedinError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.linkIdentity({
      provider: 'linkedin_oidc',
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent('/perfil?linked=1')}` },
    })
    if (error) { setLinkedinError(error.message); setLinkedinLoading(false) }
  }

  return (
    <div className="min-h-dvh bg-white flex flex-col">
      <div className="h-[3px] bg-[#FF4F00] w-full" />

      <header className="pt-10 pb-0 text-center px-6">
        <Link href="/" className="inline-block">
          <NebbulerWordmark size={38} />
        </Link>
        <hr className="mt-5 border-t border-[#121212]" />
      </header>

      <main className="flex-1 flex flex-col items-center px-6 py-16">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 text-center">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="" width={56} height={56} className="rounded-full mx-auto mb-4" referrerPolicy="no-referrer" />
            ) : (
              <span className="w-[56px] h-[56px] rounded-full bg-[#111] text-white text-[22px] font-bold flex items-center justify-center mx-auto mb-4">
                {(name || email).charAt(0).toUpperCase()}
              </span>
            )}
            <h1 className="font-serif text-[#121212] mb-2 leading-tight" style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.01em' }}>
              Tu perfil
            </h1>
            <p className="font-sans text-[14px] text-[#666666] break-all">{email}</p>
          </div>

          {justLinked && (
            <div className="mb-5 border-l-2 border-[#121212] pl-3 py-1">
              <p className="font-sans text-[13px] text-[#121212]">LinkedIn vinculado correctamente.</p>
            </div>
          )}

          {/* Nombre para mostrar */}
          <div className="flex flex-col gap-1.5 mb-5">
            <label htmlFor="full_name" className="font-sans text-[12px] font-medium text-[#121212] uppercase tracking-wide">
              Nombre para mostrar
            </label>
            <input
              id="full_name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tu nombre"
              className="w-full border-b border-[#DEDEDE] px-0 py-2.5 font-sans text-[14px] text-[#121212] placeholder:text-[#AAAAAA] bg-white focus:outline-none focus:border-[#121212]"
            />
            <p className="font-sans text-[12px] text-[#666666] mt-1">Así vas a aparecer cuando comentes en Nebbuler.</p>
            {saveError && <p className="font-sans text-[12px] text-[#FF4F00]">{saveError}</p>}
            {saveMsg && <p className="font-sans text-[12px] text-[#666666]">{saveMsg}</p>}
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || name.trim() === fullName.trim()}
            className="w-full bg-[#121212] text-white font-sans text-[13px] font-medium py-3.5 hover:bg-[#333] transition-colors disabled:opacity-50 mb-8"
          >
            {saving ? 'Guardando…' : 'Guardar nombre'}
          </button>

          <div className="my-6 flex items-center gap-4">
            <hr className="flex-1 border-t border-[#DEDEDE]" />
            <span className="font-sans text-[11px] font-medium text-[#666666] uppercase tracking-widest">Cuentas vinculadas</span>
            <hr className="flex-1 border-t border-[#DEDEDE]" />
          </div>

          {linkedinError && (
            <div className="mb-4 border-l-2 border-[#FF4F00] pl-3 py-1">
              <p className="font-sans text-[13px] text-[#FF4F00]">{linkedinError}</p>
            </div>
          )}

          {linkedinLinked ? (
            <div className="w-full border border-[#DEDEDE] px-4 py-3.5 flex items-center gap-2.5 mb-8">
              <LinkedInIcon />
              <span className="font-sans text-[13px] text-[#121212]">LinkedIn vinculado</span>
              <span className="ml-auto text-[#121212]">✓</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLinkLinkedIn}
              disabled={linkedinLoading}
              className="w-full bg-[#0A66C2] text-white font-sans text-[13px] font-semibold py-3.5 hover:bg-[#004182] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50 mb-8"
            >
              <LinkedInIcon />
              {linkedinLoading ? 'Redirigiendo…' : 'Vincular LinkedIn'}
            </button>
          )}

          <div className="flex items-center justify-between">
            <Link href="/" className="font-sans text-[12px] text-[#666666] hover:text-[#121212] transition-colors">
              ← Volver al inicio
            </Link>
            <SignOutButton className="font-sans text-[12px] text-[#666666] underline hover:text-[#121212]">
              Cerrar sesión
            </SignOutButton>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center border-t border-[#DEDEDE]">
        <p className="font-sans text-[11px] text-[#666666]">Nebbuler · hello@nebbuler.com</p>
      </footer>
    </div>
  )
}
