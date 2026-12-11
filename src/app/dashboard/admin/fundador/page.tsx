import { requireOfficial } from '@/lib/fundadores/server'
import { getFounder } from '@/lib/founder-server'
import { FOUNDER, FOUNDER_PATH } from '@/lib/founder'
import FounderEditor from './_client'

export const dynamic = 'force-dynamic'

export default async function AdminFundadorPage() {
  await requireOfficial()
  const f = await getFounder()
  return (
    <div className="flex-1 overflow-y-auto">
    <div className="mx-auto max-w-5xl px-4 py-8 pb-16">
      <h1 className="font-serif text-[28px] font-bold text-[#121212]">Mi página de fundador</h1>
      <p className="mt-1 mb-6 text-[14px] text-[#5B6068]">
        Lo que cambies aquí se actualiza en tu página pública, en “Sobre”, en Prensa y en la firma de tus columnas.
      </p>
      <FounderEditor
        name={f.name}
        path={FOUNDER_PATH}
        initial={{ role: f.role, location: f.location, shortBio: f.shortBio, bio: f.bio, photo: f.photo ?? '', email: f.email ?? '', links: f.links }}
        defaults={{ role: FOUNDER.role, location: FOUNDER.location, shortBio: FOUNDER.shortBio, bio: FOUNDER.bio }}
      />
    </div>
    </div>
  )
}
