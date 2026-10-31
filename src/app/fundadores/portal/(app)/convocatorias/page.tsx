import { requireFounder } from '@/lib/fundadores/server'
import { CALLS } from '@/lib/fundadores/content'
import { Card, PageHead } from '../../_components/ui'

export default async function ConvocatoriasPage() {
  const { startup } = await requireFounder()
  const rows = CALLS.filter((c) => !startup.country || c.country === startup.country || c.country === 'LATAM')

  return (
    <>
      <PageHead label="Convocatorias" title="Fondos, aceleradoras y subvenciones">
        Agenda curada por el equipo, filtrada para tu país. Solo se publican convocatorias verificadas.
      </PageHead>
      {rows.length === 0 ? (
        <Card>
          <h2 className="font-semibold">Estamos armando la primera agenda</h2>
          <p className="text-[14px] text-[#5B6068]">Cuando haya convocatorias verificadas para {startup.country ?? 'tu país'}, aparecerán aquí con su fecha de cierre.</p>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[#E4E1DA] bg-white">
          <table className="w-full min-w-[620px] border-collapse text-[14px]">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-[0.1em] text-[#5B6068]">
                <th className="px-4 py-3">Nombre</th><th className="px-4 py-3">Tipo</th><th className="px-4 py-3">País</th><th className="px-4 py-3">Etapa</th><th className="px-4 py-3">Cierra</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.name} className="border-t border-[#E4E1DA]">
                  <td className="px-4 py-3 font-semibold"><a href={c.url} target="_blank" rel="noopener noreferrer" className="underline">{c.name}</a></td>
                  <td className="px-4 py-3">{c.kind}</td><td className="px-4 py-3">{c.country}</td><td className="px-4 py-3">{c.stage}</td><td className="px-4 py-3 font-mono text-[13px]">{c.deadline}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
