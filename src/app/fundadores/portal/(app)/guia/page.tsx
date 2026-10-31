import { requireFounder } from '@/lib/fundadores/server'
import { GUIDE_STATUS_LABEL, guideFor } from '@/lib/fundadores/content'
import { Card, PageHead, Tag } from '../../_components/ui'

export default async function GuiaPage() {
  const { startup } = await requireFounder()
  const guide = guideFor(startup.country)

  return (
    <>
      <PageHead label="Guía por país" title={startup.country ? `Guía para ${startup.country}` : 'Guía por país'}>
        Se escribe con colaboradores locales de cada país. Es orientación, no asesoría legal, y cada guía lleva su fecha de revisión.
      </PageHead>
      {!startup.country ? (
        <Card><p className="text-[14px] text-[#5B6068]">Elige tu país sede en la ficha para ver la guía que te corresponde.</p></Card>
      ) : !guide ? (
        <Card>
          <h2 className="font-semibold">Todavía no hay guía para {startup.country}</h2>
          <p className="text-[14px] text-[#5B6068]">Estamos buscando a una persona local para escribirla. Tendrá la misma estructura que las demás: tipo de sociedad, constitución, acuerdo de cofundadores, impuestos y fondos.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-2.5">
          {guide.steps.map((s, i) => (
            <details key={s.title} open={i === 0} className="group rounded-lg border border-[#E4E1DA] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,18,21,0.04)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                <span>{i + 1}. {s.title}</span>
                <Tag tone={s.status === 'publicada' ? 'ok' : 'warn'}>{GUIDE_STATUS_LABEL[s.status]}</Tag>
              </summary>
              <p className="mt-2 text-[14px] text-[#5B6068]">{s.summary}</p>
            </details>
          ))}
        </div>
      )}
    </>
  )
}
