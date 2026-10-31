import { PageHead, Card, Tag } from '../../_components/ui'

export default function RondasPage() {
  return (
    <>
      <PageHead label="Rondas" title="Rondas y fondeo">
        Más adelante, Nebbuler reunirá inversores regionales que evaluarán startups del ecosistema.
      </PageHead>
      <Card className="border-dashed opacity-80">
        <div className="flex items-center justify-between"><h2 className="font-semibold">Presentaciones a inversores</h2><Tag>Próximamente</Tag></div>
        <p className="text-[14px] text-[#5B6068]">Cuando se abra, solo se compartirán perfiles de startups que hayan dado su autorización en la ficha. Por ahora, el primer paso es el boletín a inversores.</p>
      </Card>
    </>
  )
}
