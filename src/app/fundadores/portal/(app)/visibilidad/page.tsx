import { requireFounder } from '@/lib/fundadores/server'
import { visibilityLevels } from '@/lib/fundadores/progress'
import { Card, PageHead, Tag } from '../../_components/ui'

export default async function VisibilidadPage() {
  const { db, startup } = await requireFounder()
  const { data } = await db.from('sala_founder_milestones').select('status').eq('startup_id', startup.id)
  const levels = visibilityLevels(startup, ((data ?? []) as Array<{ status: string }>).map((m) => m.status))

  return (
    <>
      <PageHead label="Visibilidad" title="De la ficha al boletín a inversores">
        Tres niveles. Cada uno lo decide el equipo editorial según calidad y avance. Pedir testers no cambia esa decisión.
      </PageHead>
      <div className="grid gap-4 md:grid-cols-3">
        {levels.map((l) => (
          <Card key={l.key} highlight={l.reached}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold text-[16px]">{l.title}</h2>
              <Tag tone={l.reached ? 'ok' : 'neutral'}>{l.reached ? l.reachedLabel : 'Pendiente'}</Tag>
            </div>
            <p className="text-[14px] text-[#5B6068]">{l.description}</p>
            <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#9A7B3F]">Requisito</span>
            <p className="text-[14px]">{l.requirement}</p>
          </Card>
        ))}
      </div>
      <p className="border-l-2 border-[#C8A96A] bg-[#FAF6EC] px-4 py-3 text-[14px]">
        Todo contenido escrito por fundadores se publica con la etiqueta «Contenido de fundador», para que el lector distinga el periodismo de Nebbuler de la voz de la startup.
      </p>
    </>
  )
}
