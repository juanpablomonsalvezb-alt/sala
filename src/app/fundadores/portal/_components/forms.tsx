'use client'

import { useActionState, useState } from 'react'
import { saveStartup, submitMilestone, requestTesters, type ActionResult } from '../_actions'
import { COUNTRIES, MILESTONE_KINDS, TESTER_TASKS, TESTER_ZONES } from '@/lib/fundadores/content'
import { STAGES } from '@/app/fundadores/postular/_stages'
import type { FounderStartup } from '@/lib/fundadores/server'
import { uploadFile, pickFile } from '@/lib/upload-client'
import { UPLOAD_CATEGORIES } from '@/lib/upload-config'
import { Card, Field, Tag, btnCls, btnGhostCls, inputCls } from './ui'

const initial: ActionResult = {}

function Status({ state, okText }: { state: ActionResult; okText: string }) {
  if (state.error) return <p role="alert" className="text-[13px] text-[#B42318]">{state.error}</p>
  if (state.ok) return <p role="status" className="text-[13px] text-[#0E7A55]">{okText}</p>
  return null
}

export function StartupForm({ startup }: { startup: FounderStartup }) {
  const [state, action, pending] = useActionState(saveStartup, initial)
  const [live, setLive] = useState({
    name: startup.name,
    country: startup.country ?? '',
    sector: startup.sector ?? '',
    stage: startup.stage ?? '',
    pitch: startup.pitch ?? '',
    ask: startup.ask ?? '',
  })
  const set = (k: keyof typeof live) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setLive((p) => ({ ...p, [k]: e.target.value }))
  const [logo, setLogo] = useState(startup.logo_url ?? '')
  const [logoBusy, setLogoBusy] = useState(false)
  const [logoError, setLogoError] = useState<string | null>(null)

  async function chooseLogo() {
    setLogoError(null)
    const file = await pickFile(UPLOAD_CATEGORIES.image.accept)
    if (!file) return
    setLogoBusy(true)
    try {
      const res = await uploadFile(file, 'image')
      setLogo(res.url)
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : 'No se pudo subir el logo.')
    } finally {
      setLogoBusy(false)
    }
  }

  const stageLabel = STAGES.find((s) => s.value === live.stage)?.label

  return (
    <form action={action} className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-start">
      <Card>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="grid h-20 w-20 flex-none place-items-center overflow-hidden rounded-md border border-[#E4E1DA] bg-[#FAF9F7]">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt={`Logo de ${live.name}`} className="h-full w-full object-contain" />
            ) : (
              <span className="text-[11px] text-[#8A8F98]">Sin logo</span>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <input type="hidden" name="logo_url" value={logo} />
            <div className="flex gap-2 flex-wrap">
              <button type="button" onClick={chooseLogo} disabled={logoBusy} className={btnGhostCls}>
                {logoBusy ? 'Subiendo…' : logo ? 'Cambiar logo' : 'Subir logo'}
              </button>
              {logo && <button type="button" onClick={() => setLogo('')} className={btnGhostCls}>Quitar</button>}
            </div>
            <p className="text-[12px] text-[#5B6068]">PNG, JPG o WebP, hasta 8 MB. Sube la versión más grande y nítida que tengas, cuadrada si puedes y sobre fondo transparente (PNG).</p>
            {logoError && <p role="alert" className="text-[13px] text-[#B42318]">{logoError}</p>}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tu nombre" htmlFor="founder_name"><input id="founder_name" name="founder_name" defaultValue={startup.founder_name ?? ''} className={inputCls} maxLength={120} /></Field>
          <Field label="Cargo" htmlFor="founder_role"><input id="founder_role" name="founder_role" defaultValue={startup.founder_role ?? ''} className={inputCls} maxLength={60} placeholder="CEO, CTO…" /></Field>
          <Field label="Startup" htmlFor="name"><input id="name" name="name" required value={live.name} onChange={set('name')} className={inputCls} maxLength={120} /></Field>
          <Field label="Web" htmlFor="website_url"><input id="website_url" name="website_url" defaultValue={startup.website_url ?? ''} className={inputCls} maxLength={300} placeholder="https://" /></Field>
          <Field label="País sede" htmlFor="country">
            <select id="country" name="country" value={live.country} onChange={set('country')} className={inputCls}>
              <option value="">Elige un país</option>
              {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Etapa" htmlFor="stage">
            <select id="stage" name="stage" value={live.stage} onChange={set('stage')} className={inputCls}>
              <option value="">Elige una etapa</option>
              {STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </Field>
          <Field label="Sector" htmlFor="sector" className="sm:col-span-2"><input id="sector" name="sector" value={live.sector} onChange={set('sector')} className={inputCls} maxLength={60} placeholder="SaaS B2B, agtech, fintech…" /></Field>
          <Field label="¿Qué problema resuelves y para quién?" htmlFor="pitch" className="sm:col-span-2">
            <textarea id="pitch" name="pitch" value={live.pitch} onChange={set('pitch')} className={`${inputCls} min-h-[100px]`} maxLength={600} placeholder="Dos o tres frases claras." />
          </Field>
          <Field label="¿Qué necesitas ahora?" htmlFor="ask" className="sm:col-span-2"><input id="ask" name="ask" value={live.ask} onChange={set('ask')} className={inputCls} maxLength={200} placeholder="5 pilotos, un primer cliente, una ronda pre-semilla…" /></Field>
        </div>
        <label className="flex items-start gap-2.5 text-[14px] text-[#14161A]">
          <input type="checkbox" name="showcase_consent" defaultChecked={startup.showcase_consent} className="mt-1 h-4 w-4 accent-[#FF4F00]" />
          Autorizo a Nebbuler a mostrar este perfil en el Semillero y, si yo lo apruebo, compartirlo con inversores.
        </label>
        <div className="flex items-center gap-4 flex-wrap">
          <button type="submit" disabled={pending} className={btnCls}>{pending ? 'Guardando…' : 'Guardar ficha'}</button>
          <Status state={state} okText="Ficha guardada." />
        </div>
      </Card>

      <div className="flex flex-col gap-2.5">
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#9A7B3F]">Así se verá en el Semillero</span>
        <div className="rounded-lg border border-[#C8A96A]/60 bg-white p-5 flex flex-col gap-2 shadow-[0_1px_2px_rgba(16,18,21,0.04)]">
          <div className="flex items-start justify-between gap-3">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className="h-12 w-12 rounded-md border border-[#E4E1DA] bg-white object-contain" />
            ) : (
              <div className="grid h-12 w-12 place-items-center rounded-md bg-[#14161A] font-serif text-[20px] font-bold text-[#C8A96A]">
                {(live.name.trim().charAt(0) || 'N').toUpperCase()}
              </div>
            )}
            {stageLabel && <Tag tone="gold">{stageLabel}</Tag>}
          </div>
          <h2 className="font-serif font-bold text-[20px] break-words">{live.name || 'Tu startup'}</h2>
          <p className="text-[13px] text-[#5B6068]">{[live.country, live.sector].filter(Boolean).join(' · ') || 'País · sector'}</p>
          <p className="text-[14px] text-[#14161A]">{live.pitch || 'Tu descripción aparecerá aquí.'}</p>
          {live.ask && <p className="font-mono text-[12px] text-[#5B6068]">BUSCA: {live.ask}</p>}
        </div>
        <p className="text-[12px] text-[#5B6068]">El Semillero muestra solo startups que superaron el filtro de Nebbuler. Tu perfil sale cuando el equipo lo apruebe, no al guardar.</p>
      </div>
    </form>
  )
}

export function MilestoneForm() {
  const [state, action, pending] = useActionState(submitMilestone, initial)
  return (
    <form action={action} key={state.ok ? 'sent' : 'form'}>
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tipo" htmlFor="kind">
            <select id="kind" name="kind" className={inputCls} defaultValue="producto">
              {MILESTONE_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
            </select>
          </Field>
          <Field label="Título corto" htmlFor="title"><input id="title" name="title" required minLength={3} maxLength={140} className={inputCls} placeholder="Cerramos el primer piloto" /></Field>
          <Field label="Qué pasó y por qué importa" htmlFor="body" className="sm:col-span-2">
            <textarea id="body" name="body" required minLength={10} maxLength={2000} className={`${inputCls} min-h-[120px]`} placeholder="Hechos concretos. Cifras si las tienes." />
          </Field>
        </div>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <span className="text-[13px] text-[#5B6068]">Nada se publica sin tu aprobación final del texto.</span>
          <div className="flex items-center gap-4">
            <Status state={state} okText="Hito enviado al equipo." />
            <button type="submit" disabled={pending} className={btnCls}>{pending ? 'Enviando…' : 'Enviar al equipo'}</button>
          </div>
        </div>
      </Card>
    </form>
  )
}

export function TesterForm() {
  const [state, action, pending] = useActionState(requestTesters, initial)
  const [qty, setQty] = useState(5)
  return (
    <form action={action} key={state.ok ? 'sent' : 'form'}>
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Perfil que necesitas" htmlFor="profile" className="sm:col-span-2">
            <input id="profile" name="profile" required minLength={5} maxLength={500} className={inputCls} placeholder="Dueños de estacionamientos, 30 a 55 años" />
          </Field>
          <Field label="Zona" htmlFor="zone">
            <select id="zone" name="zone" className={inputCls} defaultValue="pais">
              {TESTER_ZONES.map((z) => <option key={z.value} value={z.value}>{z.label}</option>)}
            </select>
          </Field>
          <Field label="Qué deben hacer" htmlFor="task">
            <select id="task" name="task" className={inputCls} defaultValue="prueba_30">
              {TESTER_TASKS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </Field>
          <Field label={`Cantidad de testers: ${qty}`} htmlFor="quantity" className="sm:col-span-2">
            <input id="quantity" name="quantity" type="range" min={3} max={30} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-full accent-[#FF4F00]" />
          </Field>
        </div>
        <p className="text-[13px] text-[#5B6068]">El equipo te confirma el precio antes de empezar. No se cobra nada al enviar esta solicitud.</p>
        <div className="flex items-center gap-4 flex-wrap">
          <button type="submit" disabled={pending} className={btnCls}>{pending ? 'Enviando…' : 'Solicitar testers'}</button>
          <Status state={state} okText="Solicitud enviada. El equipo te escribe pronto." />
        </div>
      </Card>
    </form>
  )
}
