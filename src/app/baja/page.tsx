import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { unsubscribeSigned } from '@/lib/newsletter'
import { verifyUnsubscribeToken } from '@/lib/newsletter-token'

export const metadata: Metadata = {
  title: 'Cancelar suscripción | Nebbuler',
  robots: { index: false, follow: false },
}

async function confirm(formData: FormData) {
  'use server'
  const token = String(formData.get('t') ?? '')
  const ok = await unsubscribeSigned(token)
  redirect(`/baja?${ok ? 'listo=1' : 'error=1'}`)
}

export default async function BajaPage({ searchParams }: { searchParams: Promise<{ t?: string; listo?: string; error?: string }> }) {
  const { t, listo, error } = await searchParams
  const valid = !!t && verifyUnsubscribeToken(t) !== null

  let title = 'Cancelar suscripción'
  let body = 'Usa el enlace que viene al final de cualquier boletín de Nebbuler.'
  if (listo) {
    title = 'Listo'
    body = 'Te diste de baja del boletín de Nebbuler. No vas a recibir más correos.'
  } else if (error || (t && !valid)) {
    title = 'Enlace no válido'
    body = 'Este enlace no es válido o ya expiró. Responde cualquier correo de Nebbuler y te damos de baja a mano.'
  } else if (valid) {
    body = '¿Confirmas que no quieres recibir más el boletín de Nebbuler?'
  }

  return (
    <main className="min-h-screen bg-[#F6F4F1] px-5 py-16 font-sans text-[#111]">
      <div className="mx-auto max-w-md border-t-4 border-[#E8521A] bg-white p-10 text-center">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-[#999]">Nebbuler</p>
        <h1 className="mb-3 font-serif text-[26px] font-bold">{title}</h1>
        <p className="mb-7 text-[15px] leading-relaxed text-[#444]">{body}</p>
        {valid && !listo && !error && (
          <form action={confirm}>
            <input type="hidden" name="t" value={t} />
            <button type="submit" className="bg-[#111] px-6 py-3 text-[12px] font-bold uppercase tracking-[0.15em] text-white hover:bg-[#E8521A]">
              Sí, darme de baja
            </button>
          </form>
        )}
        <Link href="/" className="mt-6 inline-block text-[13px] font-bold text-[#E8521A]">Ir a Nebbuler →</Link>
      </div>
    </main>
  )
}
