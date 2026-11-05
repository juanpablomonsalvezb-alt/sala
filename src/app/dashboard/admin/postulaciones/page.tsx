import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { setApplicationStatus } from './_actions'
import { approveAndInvite } from '../fundadores/_actions'

const STATUS_LABEL: Record<string, string> = {
  nuevo: 'Nuevo',
  en_evaluacion: 'En evaluación',
  aceptado: 'Aceptado',
  no_por_ahora: 'No por ahora',
}

const STAGE_LABEL: Record<string, string> = {
  idea: 'Solo una idea',
  prototipo: 'Prototipo o MVP',
  primeros_clientes: 'Primeros clientes',
  operando: 'Ya operando',
}

export const dynamic = 'force-dynamic'

export default async function PostulacionesPage({
  searchParams,
}: {
  searchParams: Promise<{ envio?: string; id?: string }>
}) {
  const { envio, id: envioId } = await searchParams
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/entrar')

  const { data: creator } = await db
    .from('sala_creators')
    .select('is_official')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!creator?.is_official) redirect('/dashboard')

  const { data: rows } = await db
    .from('sala_founder_applications')
    .select('id, full_name, email, linkedin_url, company_name, stage, sector, description, website_url, status, created_at')
    .order('created_at', { ascending: false })
    .limit(200)

  const { data: startups } = await db
    .from('sala_founder_startups')
    .select('application_id, invited_at, owner_user_id')
  const inviteByApp = new Map<string, { invited_at: string | null; owner_user_id: string | null }>(
    (startups ?? []).map((x: { application_id: string; invited_at: string | null; owner_user_id: string | null }) => [x.application_id, x]),
  )

  const list = (rows ?? []) as Array<{
    id: string
    full_name: string
    email: string
    linkedin_url: string | null
    company_name: string
    stage: string
    sector: string | null
    description: string
    website_url: string | null
    status: string
    created_at: string
  }>

  return (
    <main className="flex-1 overflow-y-auto max-w-4xl w-full mx-auto px-6 py-10 font-sans text-[#121212]">
      <h1 className="font-serif font-bold text-[28px] mb-1">Postulaciones de fundadores</h1>
      <p className="text-[13px] text-[#666] mb-8">
        {list.length} {list.length === 1 ? 'postulación' : 'postulaciones'}. Solo visibles para Nebbuler Oficial.{' '}
        <Link href="/dashboard/admin/fundadores" className="underline">Ir al portal de fundadores</Link>
      </p>

      {list.length === 0 ? (
        <p className="text-[14px] text-[#666]">Todavía no llegan postulaciones.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {list.map((a) => (
            <article key={a.id} className="border border-[#DEDEDE] bg-white p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <h2 className="font-bold text-[17px]">{a.company_name}</h2>
                <span className="text-[12px] text-[#666]">
                  {new Date(a.created_at).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
              <p className="text-[14px] mb-1">
                {a.full_name} · <a href={`mailto:${a.email}`} className="underline">{a.email}</a>
              </p>
              <p className="text-[12px] text-[#666] mb-3">
                {STAGE_LABEL[a.stage] ?? a.stage}
                {a.sector && ` · ${a.sector}`}
                {a.linkedin_url && (
                  <> · <a href={a.linkedin_url} target="_blank" rel="noopener noreferrer" className="underline">LinkedIn</a></>
                )}
                {a.website_url && (
                  <> · <a href={a.website_url} target="_blank" rel="noopener noreferrer" className="underline">Web</a></>
                )}
              </p>
              <p className="text-[14px] leading-relaxed whitespace-pre-line mb-4">{a.description}</p>

              <form action={setApplicationStatus} className="flex items-center gap-2">
                <input type="hidden" name="id" value={a.id} />
                <label className="text-[12px] text-[#666]" htmlFor={`status-${a.id}`}>Estado</label>
                <select id={`status-${a.id}`} name="status" defaultValue={a.status} className="border border-[#DEDEDE] px-2 py-1 text-[13px]">
                  {Object.entries(STATUS_LABEL).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <button type="submit" className="border border-[#121212] px-3 py-1 text-[13px] hover:bg-[#121212] hover:text-white">
                  Guardar
                </button>
              </form>
              {(() => {
                const inv = inviteByApp.get(a.id)
                const fmt = (d: string) => new Date(d).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' })
                if (envioId === a.id && envio === 'fallo') {
                  return <p className="mt-4 text-[13px] font-semibold text-[#B42318]">No se pudo enviar el correo. Reintenta con el botón de abajo.</p>
                }
                if (envioId === a.id && envio === 'ok') {
                  return <p className="mt-4 text-[13px] font-semibold text-[#067647]">Correo enviado a {a.email}.</p>
                }
                if (inv?.owner_user_id) return <p className="mt-4 text-[13px] text-[#067647]">Ya entró al portal.</p>
                if (inv?.invited_at) return <p className="mt-4 text-[13px] text-[#067647]">Acceso enviado el {fmt(inv.invited_at)}. Aún no entra.</p>
                return <p className="mt-4 text-[13px] text-[#666]">Acceso al portal: no enviado.</p>
              })()}
              <form action={approveAndInvite} className="mt-3 flex items-center gap-3">
                <input type="hidden" name="id" value={a.id} />
                <button type="submit" className="bg-[#121212] text-white px-3 py-1.5 text-[13px] hover:bg-[#FF4F00]">
                  {a.status === 'aceptado' ? 'Reenviar acceso al portal' : 'Aprobar y enviar acceso'}
                </button>
                <span className="text-[12px] text-[#666]">Marca como aceptado y envía el link de un solo uso a {a.email}.</span>
              </form>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}
