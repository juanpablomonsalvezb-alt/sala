'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { submitInquiry } from '@/lib/inquiries/actions'
import type { InquiryService } from '@/lib/inquiries/types'

const field =
  'w-full bg-transparent border-b border-white/30 focus:border-[#E8521A] outline-none py-3 text-[16px] text-white placeholder:text-white/40 transition-colors'
const label = 'block text-[11px] font-bold uppercase tracking-[0.18em] text-white/60'

export function InquiryForm({
  service,
  submitLabel = 'Enviar solicitud',
  defaultMessage = '',
}: {
  service: InquiryService
  submitLabel?: string
  defaultMessage?: string
}) {
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [pending, startTransition] = useTransition()

  // onSubmit en vez de action: así React no vacía los campos si hay un error.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    setError('')
    startTransition(async () => {
      try {
        const result = await submitInquiry(data)
        if (result.error) setError(result.error)
        else setDone(true)
      } catch {
        setError('No pudimos enviar tu solicitud. Revisa tu conexión e inténtalo de nuevo.')
      }
    })
  }

  if (done) {
    return (
      <p role="status" className="border-l-2 border-[#E8521A] pl-4 text-[16px] text-white">
        Recibimos tu solicitud. Te responderemos al correo que dejaste.
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 sm:grid-cols-2">
      <input type="hidden" name="service" value={service} />
      <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className={label}>
        Nombre
        <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={field} />
      </label>
      <label className={label}>
        Email
        <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
      </label>
      <label className={label}>
        Organización
        <input name="organization" required minLength={2} maxLength={160} autoComplete="organization" className={field} />
      </label>
      <label className={label}>
        Cargo (opcional)
        <input name="role" maxLength={120} autoComplete="organization-title" className={field} />
      </label>
      <label className={`${label} sm:col-span-2`}>
        Mensaje
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={3000}
          rows={4}
          defaultValue={defaultMessage}
          className={`${field} resize-y`}
        />
      </label>
      {error && (
        <p role="alert" className="text-[14px] text-[#FF8A5C] sm:col-span-2">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="justify-self-start bg-[#E8521A] px-7 py-4 text-[14px] font-bold text-[#0D0D0D] transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? 'Enviando…' : submitLabel}
      </button>
    </form>
  )
}
