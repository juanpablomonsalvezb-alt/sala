import Link from 'next/link'
import { requireFounder } from '@/lib/fundadores/server'
import { profileChecklist, visibilityLevels } from '@/lib/fundadores/progress'
import { guideFor } from '@/lib/fundadores/content'
import { Card, PageHead, Tag, btnCls, btnGhostCls } from '../_components/ui'

export default async function PortalHome() {
  const { db, startup } = await requireFounder()
  const { data: ms } = await db
    .from('sala_founder_milestones')
    .select('status')
    .eq('startup_id', startup.id)
  const statuses = ((ms ?? []) as Array<{ status: string }>).map((m) => m.status)

  const { items, pct } = profileChecklist(startup)
  const levels = visibilityLevels(startup, statuses)
  const guide = guideFor(startup.country)
  const first = startup.founder_name?.split(' ')[0]

  return (
    <>
      <PageHead label="Inicio" title={`Bienvenido${first ? `, ${first}` : ''}`}>
        Este es el espacio de {startup.name} dentro de Nebbuler. Lo que hagas aquí puede terminar en el Semillero, en una columna o en el boletín.
      </PageHead>

      <div className="grid gap-4 md:grid-cols-3">
        <Card highlight>
          <div className="flex items-baseline justify-between">
            <h2 className="font-semibold text-[15px]">Completa tu ficha</h2>
            <span className="font-mono text-[13px] text-[#5B6068]">{pct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#ECEAE4] overflow-hidden"><div className="h-full bg-[#FF4F00]" style={{ width: `${pct}%` }} /></div>
          <ul className="flex flex-col gap-2 text-[14px]">
            {items.map((i) => (
              <li key={i.label} className="flex items-start gap-2.5">
                <span className={`mt-1 h-3.5 w-3.5 flex-none rounded-full border-[1.5px] ${i.done ? 'bg-[#0E7A55] border-[#0E7A55]' : 'border-[#C9C4B8]'}`} aria-hidden />
                <span className={i.done ? 'text-[#5B6068]' : ''}>{i.label}</span>
              </li>
            ))}
          </ul>
          <Link href="/fundadores/portal/startup" className={`${btnCls} self-start`}>Ir a mi ficha</Link>
        </Card>

        <Card>
          <h2 className="font-semibold text-[15px]">Tu visibilidad</h2>
          <ul className="flex flex-col gap-2 text-[14px]">
            <li className="flex items-start gap-2.5"><span className="mt-1 h-3.5 w-3.5 flex-none rounded-full bg-[#0E7A55] border-[1.5px] border-[#0E7A55]" aria-hidden /><span>Postulación aprobada</span></li>
            {levels.map((l) => (
              <li key={l.key} className="flex items-start gap-2.5">
                <span className={`mt-1 h-3.5 w-3.5 flex-none rounded-full border-[1.5px] ${l.reached ? 'bg-[#0E7A55] border-[#0E7A55]' : 'border-[#C9C4B8]'}`} aria-hidden />
                <span>{l.title}</span>
              </li>
            ))}
          </ul>
          <Link href="/fundadores/portal/visibilidad" className={`${btnGhostCls} self-start`}>Ver cómo avanzar</Link>
        </Card>

        <Card>
          <h2 className="font-semibold text-[15px]">Para tu país</h2>
          <p className="text-[14px] text-[#5B6068]">
            {!startup.country
              ? 'Elige tu país en la ficha para ver la guía que te corresponde.'
              : guide
                ? `${startup.country}: ${guide.steps.length} guías en preparación para constituir y financiar tu startup.`
                : `${startup.country}: estamos buscando a una persona local para escribir la guía.`}
          </p>
          <Link href="/fundadores/portal/guia" className={`${btnGhostCls} self-start`}>Abrir guía</Link>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between"><h2 className="font-semibold text-[15px]">Próximo paso</h2><Tag tone="gold">Sugerido</Tag></div>
        <p className="text-[14px] text-[#5B6068]">
          {statuses.length === 0
            ? 'Cuéntanos tu primer hito: qué hiciste esta semana que no estaba hecho el mes pasado. El equipo puede convertirlo en una columna.'
            : 'Sigue enviando hitos cada vez que pase algo importante. Cada uno puede llegar al boletín.'}
        </p>
        <Link href="/fundadores/portal/hitos" className={`${btnCls} self-start`}>Enviar un hito</Link>
      </Card>
    </>
  )
}
