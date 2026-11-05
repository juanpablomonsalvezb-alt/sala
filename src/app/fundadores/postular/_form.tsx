'use client'

import { useState, useTransition, type FormEvent } from 'react'
import Link from 'next/link'
import { NebbulerWordmark } from '@/components/nebbuler-wordmark'
import { submitFounderApplication } from './_actions'
import { STAGES, type Stage } from './_stages'

type Values = {
  fullName: string
  email: string
  companyName: string
  stage: Stage | ''
  sector: string
  description: string
  websiteUrl: string
  linkedin: string
  consent: boolean
}

const INITIAL: Values = {
  fullName: '',
  email: '',
  companyName: '',
  stage: '',
  sector: '',
  description: '',
  websiteUrl: '',
  linkedin: '',
  consent: false,
}

const STEPS = ['Tú', 'Proyecto', 'Historia', 'Confirmar'] as const
const LAST = STEPS.length - 1

const fieldClass =
  'w-full bg-transparent border-0 border-b-2 border-white/35 focus:border-[#FF4F00] outline-none py-3 font-serif text-[18px] sm:text-[20px] text-white placeholder:text-[#8A8A8A] transition-colors duration-300'
const smallLabel = 'block text-[11px] font-bold uppercase tracking-[0.2em] text-[#D4D4D4] mb-2'
// Marco naranja del formulario: el mismo contorno que la tarjeta destacada de la portada.
const PANEL =
  'border border-[#FF4F00] bg-[#1E1E1E] p-7 sm:p-12 shadow-[0_0_70px_-24px_rgba(255,79,0,0.55)]'

const primaryBtn =
  'inline-flex items-center gap-3 bg-[#FF4F00] text-white text-[15px] font-semibold px-7 py-4 hover:bg-white hover:text-[#121212] transition-colors duration-300 disabled:opacity-60 disabled:cursor-wait'

export default function FounderWizard() {
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<Values>(INITIAL)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [pending, startTransition] = useTransition()

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setError('')
  }

  function validate(s: number): string {
    if (s === 0) {
      if (values.fullName.trim().length < 2) return 'Escribe tu nombre completo.'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) return 'Revisa tu email.'
    }
    if (s === 1) {
      if (!values.companyName.trim()) return 'Escribe el nombre de tu startup o idea.'
      if (!values.stage) return 'Elige en qué etapa estás.'
    }
    if (s === 2 && values.description.trim().length < 20) {
      return 'Cuéntanos un poco más: mínimo 20 caracteres.'
    }
    if (s === 3 && !values.consent) {
      return 'Necesitamos tu consentimiento para evaluar tu postulación.'
    }
    return ''
  }

  function goNext() {
    const err = validate(step)
    if (err) return setError(err)
    setError('')
    setStep((s) => Math.min(s + 1, LAST))
  }

  function goBack() {
    setError('')
    setStep((s) => Math.max(s - 1, 0))
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (step < LAST) return goNext()

    // Revalida todos los pasos antes de enviar, por si se cambió algo atrás.
    for (let s = 0; s <= LAST; s++) {
      const err = validate(s)
      if (err) {
        setError(err)
        setStep(s)
        return
      }
    }

    const fd = new FormData()
    fd.set('full_name', values.fullName)
    fd.set('email', values.email)
    fd.set('linkedin_url', values.linkedin)
    fd.set('company_name', values.companyName)
    fd.set('stage', values.stage)
    fd.set('sector', values.sector)
    fd.set('description', values.description)
    fd.set('website_url', values.websiteUrl)
    fd.set('consent', 'on')
    fd.set('website_hp', '')

    startTransition(async () => {
      const result = await submitFounderApplication({}, fd)
      if (result.error) setError(result.error)
      else setDone(true)
    })
  }

  const progress = ((step + 1) / STEPS.length) * 100
  const firstName = values.fullName.trim().split(/\s+/)[0] ?? ''

  return (
    <div className="min-h-screen bg-[#121212] text-white flex flex-col">
      <style>{`
        @keyframes fx-in { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        .fx-in { animation: fx-in .55s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .fx-in { animation: none; } }
      `}</style>

      <header className="px-6 sm:px-10 pt-7 flex items-center justify-between">
        <Link href="/" aria-label="Volver a Nebbuler">
          <NebbulerWordmark size={20} variant="light" />
        </Link>
        {!done && (
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#BBBBBB]">
            Paso {step + 1} de {STEPS.length}
          </span>
        )}
      </header>

      {!done && (
        <div className="px-6 sm:px-10 mt-6">
          <div className="h-[3px] bg-white/10 w-full">
            <div
              className="h-full bg-[#FF4F00] transition-[width] duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <ol className="mt-3 grid grid-cols-4 text-[11px] uppercase tracking-[0.14em]">
            {STEPS.map((label, i) => (
              <li key={label} className={i <= step ? 'text-white' : 'text-[#8A8A8A]'}>
                {label}
              </li>
            ))}
          </ol>
        </div>
      )}

      <main className="flex-1 flex items-center justify-center px-6 sm:px-10 py-14">
        <div className="w-full max-w-xl">
          {done ? (
            <div key="done" className={`fx-in ${PANEL}`}>
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#FF4F00] mb-5">
                Postulación recibida
              </p>
              <h1 className="font-serif font-bold text-white text-[clamp(30px,4vw,44px)] leading-[1.1] tracking-[-0.015em]">
                Gracias{firstName ? `, ${firstName}` : ''}. Ya lo tenemos.
              </h1>
              <ul className="mt-10 grid gap-5 border-t border-white/10 pt-8">
                {[
                  ['Lo revisamos con calma.', 'Cada postulación pasa por el equipo.'],
                  ['Si encaja, te escribimos.', `A ${values.email.trim()}, para conocer más de tu proyecto.`],
                  ['Sin costo y sin compromiso.', 'Postular no garantiza una respuesta positiva.'],
                ].map(([title, text]) => (
                  <li key={title} className="flex gap-4">
                    <span className="mt-2 w-2 h-2 bg-[#FF4F00] shrink-0" />
                    <div>
                      <p className="font-serif font-bold text-[19px] text-white">{title}</p>
                      <p className="text-[15px] text-[#E6E6E6] mt-1">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link href="/" className="inline-block mt-12 text-[14px] text-[#EEEEEE] underline underline-offset-4 hover:text-white">
                Volver a Nebbuler
              </Link>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate key={step} className={`fx-in ${PANEL}`}>
              {step === 0 && (
                <div className="grid gap-10">
                  <div>
                    <p className={smallLabel}>Empecemos</p>
                    <h1 className="font-serif font-bold text-white text-[clamp(22px,2.6vw,30px)] leading-tight tracking-[-0.01em]">
                      ¿Cómo te llamas?
                    </h1>
                  </div>
                  <div>
                    <label htmlFor="full_name" className={smallLabel}>Nombre completo</label>
                    <input
                      id="full_name"
                      autoFocus
                      autoComplete="name"
                      maxLength={120}
                      value={values.fullName}
                      onChange={(e) => set('fullName', e.target.value)}
                      className={fieldClass}
                      placeholder="Nombre y apellido"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className={smallLabel}>Email</label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      maxLength={200}
                      value={values.email}
                      onChange={(e) => set('email', e.target.value)}
                      className={fieldClass}
                      placeholder="tu@correo.com"
                    />
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="grid gap-10">
                  <div>
                    <p className={smallLabel}>Tu proyecto</p>
                    <h1 className="font-serif font-bold text-white text-[clamp(22px,2.6vw,30px)] leading-tight tracking-[-0.01em]">
                      ¿Cómo se llama lo que estás construyendo?
                    </h1>
                  </div>
                  <div>
                    <label htmlFor="company_name" className={smallLabel}>Startup o idea</label>
                    <input
                      id="company_name"
                      autoFocus
                      maxLength={120}
                      value={values.companyName}
                      onChange={(e) => set('companyName', e.target.value)}
                      className={fieldClass}
                      placeholder="Nombre de tu proyecto"
                    />
                  </div>
                  <fieldset>
                    <legend className={smallLabel}>¿En qué etapa estás?</legend>
                    <div className="grid grid-cols-2 gap-3">
                      {STAGES.map((s) => {
                        const active = values.stage === s.value
                        return (
                          <button
                            key={s.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => set('stage', s.value)}
                            className={`text-left p-5 border transition-colors duration-200 ${
                              active
                                ? 'border-[#FF4F00] bg-[#FF4F00] text-white'
                                : 'border-white/25 bg-white/[0.04] text-[#F0F0F0] hover:border-white/60'
                            }`}
                          >
                            <span className="font-serif font-bold text-[18px]">{s.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>
                  <div>
                    <label htmlFor="sector" className={smallLabel}>Sector (opcional)</label>
                    <input
                      id="sector"
                      maxLength={60}
                      value={values.sector}
                      onChange={(e) => set('sector', e.target.value)}
                      className={fieldClass}
                      placeholder="Fintech, salud, educación…"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="grid gap-10">
                  <div>
                    <p className={smallLabel}>Tu historia</p>
                    <h1 className="font-serif font-bold text-white text-[clamp(22px,2.6vw,30px)] leading-tight tracking-[-0.01em]">
                      ¿Qué hace y qué quiere resolver?
                    </h1>
                  </div>
                  <div>
                    <label htmlFor="description" className={smallLabel}>En unas líneas</label>
                    <textarea
                      id="description"
                      autoFocus
                      rows={4}
                      maxLength={1000}
                      value={values.description}
                      onChange={(e) => set('description', e.target.value)}
                      className={`${fieldClass} resize-none leading-snug`}
                      placeholder="Qué problema resuelve, para quién y qué has hecho hasta ahora."
                    />
                    <p className="text-right text-[12px] text-[#A0A0A0] mt-1">{values.description.length}/1000</p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-8">
                    <div>
                      <label htmlFor="website_url" className={smallLabel}>Web (opcional)</label>
                      <input
                        id="website_url"
                        type="url"
                        maxLength={300}
                        value={values.websiteUrl}
                        onChange={(e) => set('websiteUrl', e.target.value)}
                        className={`${fieldClass} text-[20px]`}
                        placeholder="https://"
                      />
                    </div>
                    <div>
                      <label htmlFor="linkedin_url" className={smallLabel}>LinkedIn (opcional)</label>
                      <input
                        id="linkedin_url"
                        type="url"
                        maxLength={300}
                        value={values.linkedin}
                        onChange={(e) => set('linkedin', e.target.value)}
                        className={`${fieldClass} text-[20px]`}
                        placeholder="https://linkedin.com/in/"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="grid gap-9">
                  <div>
                    <p className={smallLabel}>Último paso</p>
                    <h1 className="font-serif font-bold text-white text-[clamp(22px,2.6vw,30px)] leading-tight tracking-[-0.01em]">
                      Revisa y envía.
                    </h1>
                  </div>
                  <dl className="grid gap-4 border-t border-white/10 pt-6 text-[15px]">
                    {[
                      ['Nombre', values.fullName],
                      ['Email', values.email],
                      ['Proyecto', values.companyName],
                      ['Etapa', STAGES.find((s) => s.value === values.stage)?.label ?? ''],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-6 border-b border-white/5 pb-3">
                        <dt className="text-[#CFCFCF]">{k}</dt>
                        <dd className="text-right text-white">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <label className="flex gap-4 cursor-pointer text-[15px] text-[#F0F0F0] leading-relaxed">
                    <input
                      type="checkbox"
                      checked={values.consent}
                      onChange={(e) => set('consent', e.target.checked)}
                      className="mt-1 h-5 w-5 accent-[#FF4F00] shrink-0"
                    />
                    <span>
                      Acepto que Nebbuler guarde estos datos y me contacte por email para evaluar mi postulación.
                      Puedo pedir que los borren en cualquier momento.
                    </span>
                  </label>
                </div>
              )}

              {error && (
                <p role="alert" className="mt-8 text-[14px] text-[#FF8A8A]">
                  {error}
                </p>
              )}

              <div className="mt-12 flex items-center justify-between gap-4">
                {step > 0 ? (
                  <button type="button" onClick={goBack} className="text-[14px] text-[#DDDDDD] hover:text-white">
                    ← Volver
                  </button>
                ) : (
                  <span />
                )}
                {step < LAST ? (
                  <button type="submit" className={primaryBtn}>
                    Continuar <span aria-hidden="true">→</span>
                  </button>
                ) : (
                  <button type="submit" disabled={pending} className={primaryBtn}>
                    {pending ? 'Enviando…' : 'Enviar postulación'}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </main>

      {!done && (
        <footer className="px-6 sm:px-10 pb-8 text-[12px] text-[#A0A0A0]">
          Postular es gratis. No todas las postulaciones avanzan.
        </footer>
      )}
    </div>
  )
}
