import { requireFounder } from '@/lib/fundadores/server'
import { PageHead } from '../../_components/ui'
import { StartupForm } from '../../_components/forms'

export default async function StartupPage() {
  const { startup } = await requireFounder()
  return (
    <>
      <PageHead label="Mi startup" title="Ficha de la startup">
        Es la base de todo. De aquí salen tu perfil, las guías de tu país y los avisos de convocatorias.
      </PageHead>
      <StartupForm startup={startup} />
    </>
  )
}
