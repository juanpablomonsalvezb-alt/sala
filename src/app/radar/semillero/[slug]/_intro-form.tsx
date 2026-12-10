'use client'

import { useActionState } from 'react'
import { INTRO_ROLES } from '@/lib/semillero-shared'
import { requestIntro, type IntroResult } from './_actions'

const field = 'w-full border border-[#14161A] bg-white px-3 py-2 text-[14px] outline-none focus-visible:outline-2 focus-visible:outline-[#FF4F00]'

export default function IntroForm({ slug, name }: { slug: string; name: string }) {
  const [state, action, pending] = useActionState(requestIntro.bind(null, slug), {} as IntroResult)

  if (state.ok) {
    return (
      <div role="status" className="border border-[#14161A] bg-[#FBF9F4] p-5 text-[14px] leading-relaxed">
        <p className="font-serif text-[18px] font-bold">Recibido.</p>
        <p className="mt-1 text-[#2A2D33]">Revisamos tu mensaje y, si hay buen encaje, te presentamos con {name}. Te respondemos por correo.</p>
      </div>
    )
  }

  return (
    <form action={action} className="border border-[#14161A] bg-[#FBF9F4] p-5 shadow-[4px_4px_0_#14161A]">
      <h2 className="font-serif text-[20px] font-bold leading-tight">Quiero conocerlos</h2>
      <p className="mt-1 mb-4 text-[13px] leading-snug text-[#5B6068]">Nebbuler te presenta con {name} si hay buen encaje.</p>
      <div className="flex flex-col gap-3">
        <label className="text-[12px] font-bold">Tu nombre
          <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={`${field} mt-1 font-normal`} />
        </label>
        <label className="text-[12px] font-bold">Tu email
          <input name="email" type="email" required maxLength={200} autoComplete="email" className={`${field} mt-1 font-normal`} />
        </label>
        <label className="text-[12px] font-bold">Quién eres
          <select name="who" required defaultValue="" className={`${field} mt-1 font-normal`}>
            <option value="" disabled>Elige una opción</option>
            {INTRO_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </label>
        <label className="text-[12px] font-bold">Organización (opcional)
          <input name="org" maxLength={120} autoComplete="organization" className={`${field} mt-1 font-normal`} />
        </label>
        <label className="text-[12px] font-bold">Por qué quieres conocerlos
          <textarea name="message" required minLength={10} maxLength={1000} rows={4} className={`${field} mt-1 font-normal`} />
        </label>
        <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        {state.error && <p role="alert" className="text-[13px] text-[#B42318]">{state.error}</p>}
        <button type="submit" disabled={pending} className="bg-[#FF4F00] px-4 py-3 text-[12px] font-bold uppercase tracking-[0.06em] text-white hover:bg-[#D43D00] disabled:opacity-60">
          {pending ? 'Enviando…' : 'Enviar solicitud'}
        </button>
      </div>
    </form>
  )
}
