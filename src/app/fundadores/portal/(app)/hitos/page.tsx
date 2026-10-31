import { requireFounder } from '@/lib/fundadores/server'
import { MILESTONE_KINDS, MILESTONE_STEPS } from '@/lib/fundadores/content'
import { Card, PageHead, Tag } from '../../_components/ui'
import { MilestoneForm } from '../../_components/forms'

type Milestone = { id: string; kind: string; title: string; body: string; status: string; team_note: string | null; created_at: string }

export default async function HitosPage() {
  const { db, startup } = await requireFounder()
  const { data } = await db
    .from('sala_founder_milestones')
    .select('id, kind, title, body, status, team_note, created_at')
    .eq('startup_id', startup.id)
    .order('created_at', { ascending: false })
  const list = (data ?? []) as Milestone[]

  return (
    <>
      <PageHead label="Hitos" title="Cuenta lo que avanzas">
        Un hito puede ser un primer cliente, una versión, un premio o una ronda. El equipo lo revisa contigo y puede publicarlo como columna y en el boletín.
      </PageHead>
      <MilestoneForm />
      <div className="flex flex-col gap-3">
        {list.length === 0 ? (
          <Card><p className="text-[14px] text-[#5B6068]">Aún no enviaste hitos. El primero suele ser el más fácil de contar.</p></Card>
        ) : (
          list.map((m) => {
            const idx = MILESTONE_STEPS.findIndex((s) => s.value === m.status)
            const dropped = m.status === 'descartado'
            return (
              <Card key={m.id}>
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <h2 className="font-semibold text-[16px]">{m.title}</h2>
                  <Tag>{MILESTONE_KINDS.find((k) => k.value === m.kind)?.label ?? m.kind}</Tag>
                </div>
                <p className="text-[14px] text-[#5B6068] whitespace-pre-line">{m.body}</p>
                {dropped ? (
                  <Tag tone="warn">No se publicará por ahora</Tag>
                ) : (
                  <ol className="flex flex-wrap gap-1.5">
                    {MILESTONE_STEPS.map((s, i) => (
                      <li key={s.value} className={`rounded border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${
                        i < idx ? 'bg-[#0E7A55] border-[#0E7A55] text-white' : i === idx ? 'border-[#FF4F00] text-[#D43D00]' : 'border-[#D9D5CC] text-[#8A8F98]'
                      }`}>{s.label}</li>
                    ))}
                  </ol>
                )}
                {m.team_note && (
                  <p className="border-l-2 border-[#C8A96A] bg-[#FAF6EC] px-3 py-2 text-[13px]"><b>Nota del equipo:</b> {m.team_note}</p>
                )}
              </Card>
            )
          })
        )}
      </div>
    </>
  )
}
