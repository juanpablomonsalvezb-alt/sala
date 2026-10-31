import { requireFounder } from '@/lib/fundadores/server'
import { TESTER_STATUS_LABEL, TESTER_TASKS, TESTER_ZONES } from '@/lib/fundadores/content'
import { Card, PageHead, Tag } from '../../_components/ui'
import { TesterForm } from '../../_components/forms'

type Req = { id: string; profile: string; zone: string; task: string; quantity: number; status: string; team_note: string | null; created_at: string }

export default async function TestersPage() {
  const { db, startup } = await requireFounder()
  const { data } = await db
    .from('sala_founder_tester_requests')
    .select('id, profile, zone, task, quantity, status, team_note, created_at')
    .eq('startup_id', startup.id)
    .order('created_at', { ascending: false })
  const list = (data ?? []) as Req[]

  return (
    <>
      <PageHead label="Testers" title="Pide testers para tu producto">
        Defines el perfil. Nebbuler convoca a personas de tu zona que encajan, las coordina y te entrega un informe con lo que encontraron.
      </PageHead>
      <TesterForm />
      <Card>
        <h2 className="font-semibold text-[15px]">Qué pasa después</h2>
        <ol className="flex flex-col gap-2 text-[14px] text-[#5B6068] list-decimal pl-5">
          <li>El equipo revisa tu pedido y te confirma el precio. Tú decides si seguir.</li>
          <li>Nebbuler convoca testers de tu zona con ese perfil.</li>
          <li>Recibes un informe con los hallazgos, no solo opiniones sueltas.</li>
        </ol>
      </Card>
      {list.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="font-semibold text-[15px]">Tus solicitudes</h2>
          {list.map((r) => (
            <Card key={r.id}>
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <p className="font-semibold text-[15px]">{r.quantity} testers · {r.profile}</p>
                <Tag tone={r.status === 'entregado' ? 'ok' : r.status === 'cancelado' ? 'warn' : 'accent'}>{TESTER_STATUS_LABEL[r.status] ?? r.status}</Tag>
              </div>
              <p className="text-[13px] text-[#5B6068]">{TESTER_ZONES.find((z) => z.value === r.zone)?.label} · {TESTER_TASKS.find((t) => t.value === r.task)?.label}</p>
              {r.team_note && <p className="border-l-2 border-[#C8A96A] bg-[#FAF6EC] px-3 py-2 text-[13px]"><b>Nota del equipo:</b> {r.team_note}</p>}
            </Card>
          ))}
        </div>
      )}
    </>
  )
}
