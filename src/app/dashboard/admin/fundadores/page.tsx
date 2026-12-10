import Link from 'next/link'
import { requireOfficial } from '@/lib/fundadores/server'
import { MILESTONE_KINDS, TESTER_STATUS_LABEL } from '@/lib/fundadores/content'
import { STAGES } from '@/app/fundadores/postular/_stages'
import { createTestStartup, publishToSemillero, setMilestoneStatus, setTesterStatus } from './_actions'

export const dynamic = 'force-dynamic'

const MS_LABEL: Record<string, string> = {
  enviado: 'Enviado', en_revision: 'En revisión', columna: 'Columna', boletin: 'Boletín', descartado: 'Descartado',
}

type Startup = { id: string; name: string; founder_name: string | null; founder_role: string | null; country: string | null; stage: string | null; sector: string | null; website_url: string | null; pitch: string | null; logo_url: string | null; showcase_consent: boolean; owner_user_id: string | null; invite_email: string | null; claimed_at: string | null; invited_at: string | null }
type Milestone = { id: string; startup_id: string; kind: string; title: string; body: string; status: string; team_note: string | null; created_at: string }
type TesterReq = { id: string; startup_id: string; profile: string; zone: string; task: string; quantity: number; status: string; team_note: string | null; created_at: string }

const SEM_MESSAGES: Record<string, string> = {
  consent: 'Esa startup todavía no autorizó mostrar su perfil en el portal.',
  faltan: 'A esa ficha le falta el país o la descripción del problema.',
  error: 'No se pudo crear la ficha del Semillero. Inténtalo de nuevo.',
}

export default async function AdminFundadoresPage({ searchParams }: { searchParams: Promise<{ sem?: string }> }) {
  const { sem } = await searchParams
  const { admin } = await requireOfficial()
  const [{ data: startups }, { data: milestones }, { data: testers }] = await Promise.all([
    admin.from('sala_founder_startups').select('id, name, founder_name, founder_role, country, stage, sector, website_url, pitch, logo_url, showcase_consent, owner_user_id, invite_email, claimed_at, invited_at').order('created_at', { ascending: false }),
    admin.from('sala_founder_milestones').select('*').order('created_at', { ascending: false }).limit(100),
    admin.from('sala_founder_tester_requests').select('*').order('created_at', { ascending: false }).limit(100),
  ])
  const { data: linkedRows } = await admin.from('sala_semillero').select('startup_id').not('startup_id', 'is', null)
  const inSemillero = new Set(((linkedRows ?? []) as { startup_id: string }[]).map((r) => r.startup_id))
  const S = (startups ?? []) as Startup[]
  const M = (milestones ?? []) as Milestone[]
  const T = (testers ?? []) as TesterReq[]
  const nameOf = (id: string) => S.find((s) => s.id === id)?.name ?? '—'
  const input = 'border border-[#DEDEDE] px-2 py-1 text-[13px] w-full'
  const btn = 'border border-[#121212] px-3 py-1 text-[13px] hover:bg-[#121212] hover:text-white'

  return (
    <main className="flex-1 overflow-y-auto max-w-4xl w-full mx-auto px-6 py-10 font-sans text-[#121212]">
      <h1 className="font-serif font-bold text-[28px] mb-1">Nebbuler Fundadores</h1>
      <p className="text-[13px] text-[#666] mb-8">Startups, hitos y pedidos de testers. Las invitaciones se envían desde <Link href="/dashboard/admin/postulaciones" className="underline">Postulaciones</Link>.</p>

      {sem && SEM_MESSAGES[sem] && <p role="alert" className="mb-6 border border-[#B42318] bg-[#FEF3F2] p-3 text-[13px] text-[#B42318]">{SEM_MESSAGES[sem]}</p>}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-[17px]">Startups ({S.length})</h2>
          <form action={createTestStartup}><button className={btn} type="submit">Crear mi startup de prueba</button></form>
        </div>
        {S.length === 0 ? <p className="text-[14px] text-[#666]">Aún no hay startups. Aprueba una postulación o crea la tuya de prueba.</p> : (
          <ul className="flex flex-col gap-2">
            {S.map((s) => (
              <li key={s.id} className="border border-[#DEDEDE] bg-white p-4 text-[14px] flex flex-wrap justify-between gap-2">
                <span><b>{s.name}</b> · {s.founder_name ?? '—'} · {s.country ?? 'sin país'}</span>
                <span className="text-[12px] text-[#666]">{s.owner_user_id ? 'Acceso reclamado' : `Invitación enviada a ${s.invite_email ?? '—'}`}</span>
                <span className="w-full text-[13px]">
                  {inSemillero.has(s.id) ? (
                    <Link href="/dashboard/semillero" className="underline">En el Semillero (editar)</Link>
                  ) : (
                    <form action={publishToSemillero}><input type="hidden" name="id" value={s.id} /><button type="submit" className={btn}>Crear ficha en el Semillero (queda oculta)</button></form>
                  )}
                </span>
                <details className="w-full">
                  <summary className="cursor-pointer text-[13px] underline">Ver ficha completa</summary>
                  <div className="mt-3 flex flex-col gap-1.5 text-[13px]">
                    {s.logo_url && (
                      <a href={s.logo_url} target="_blank" rel="noopener noreferrer" className="self-start">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={s.logo_url} alt={`Logo de ${s.name}`} className="h-16 w-16 border border-[#DEDEDE] object-contain" />
                      </a>
                    )}
                    <p><b>Cargo:</b> {s.founder_role ?? '—'}</p>
                    <p><b>Etapa:</b> {STAGES.find((e) => e.value === s.stage)?.label ?? '—'}</p>
                    <p><b>Sector:</b> {s.sector ?? '—'}</p>
                    <p><b>Web:</b> {s.website_url ? <a href={s.website_url} target="_blank" rel="noopener noreferrer" className="underline break-all">{s.website_url}</a> : '—'}</p>
                    <p><b>Autoriza mostrar el perfil:</b> {s.showcase_consent ? 'Sí' : 'No'}</p>
                    <p className="whitespace-pre-line"><b>Problema que resuelve:</b> {s.pitch ?? '—'}</p>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
        {S.some((s) => s.owner_user_id) && <p className="text-[12px] text-[#666] mt-3">Portal: <Link href="/fundadores/portal" className="underline">/fundadores/portal</Link></p>}
      </section>

      <section className="mb-10">
        <h2 className="font-bold text-[17px] mb-3">Hitos ({M.length})</h2>
        {M.length === 0 ? <p className="text-[14px] text-[#666]">Sin hitos todavía.</p> : (
          <div className="flex flex-col gap-3">
            {M.map((m) => (
              <article key={m.id} className="border border-[#DEDEDE] bg-white p-4">
                <p className="text-[12px] text-[#666]">{nameOf(m.startup_id)} · {MILESTONE_KINDS.find((k) => k.value === m.kind)?.label} · {new Date(m.created_at).toLocaleDateString('es-CL')}</p>
                <h3 className="font-bold text-[15px]">{m.title}</h3>
                <p className="text-[14px] whitespace-pre-line mb-3">{m.body}</p>
                <form action={setMilestoneStatus} className="flex flex-col sm:flex-row gap-2 sm:items-end">
                  <input type="hidden" name="id" value={m.id} />
                  <label className="text-[12px] text-[#666] sm:w-40">Estado
                    <select name="status" defaultValue={m.status} className={input}>
                      {Object.entries(MS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </label>
                  <label className="text-[12px] text-[#666] flex-1">Nota para el fundador
                    <input name="team_note" defaultValue={m.team_note ?? ''} maxLength={1000} className={input} />
                  </label>
                  <button className={btn} type="submit">Guardar</button>
                </form>
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-bold text-[17px] mb-3">Pedidos de testers ({T.length})</h2>
        {T.length === 0 ? <p className="text-[14px] text-[#666]">Sin pedidos todavía.</p> : (
          <div className="flex flex-col gap-3">
            {T.map((t) => (
              <article key={t.id} className="border border-[#DEDEDE] bg-white p-4">
                <p className="text-[12px] text-[#666]">{nameOf(t.startup_id)} · {new Date(t.created_at).toLocaleDateString('es-CL')} · zona {t.zone} · {t.task}</p>
                <h3 className="font-bold text-[15px] mb-3">{t.quantity} testers: {t.profile}</h3>
                <form action={setTesterStatus} className="flex flex-col sm:flex-row gap-2 sm:items-end">
                  <input type="hidden" name="id" value={t.id} />
                  <label className="text-[12px] text-[#666] sm:w-40">Estado
                    <select name="status" defaultValue={t.status} className={input}>
                      {Object.entries(TESTER_STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </label>
                  <label className="text-[12px] text-[#666] flex-1">Nota para el fundador
                    <input name="team_note" defaultValue={t.team_note ?? ''} maxLength={1000} className={input} />
                  </label>
                  <button className={btn} type="submit">Guardar</button>
                </form>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
