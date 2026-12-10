import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getSemilleroProfile } from '@/lib/semillero'
import ProfileView from './_profile-view'

export const revalidate = 300

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const profile = await getSemilleroProfile(slug)
  if (!profile) return { title: 'Semillero | Nebbuler' }
  const { project: p } = profile
  const url = `https://nebbuler.com/radar/semillero/${p.slug}`
  const title = `${p.name}: ${p.tagline.slice(0, 70)} | Semillero Nebbuler`
  return {
    title,
    description: p.problem?.slice(0, 160) ?? p.tagline,
    alternates: { canonical: url },
    openGraph: { title: `${p.name} en el Semillero de Nebbuler`, description: p.tagline, url, type: 'website' },
    twitter: { card: 'summary_large_image', title: `${p.name} en el Semillero de Nebbuler`, description: p.tagline },
  }
}

export default async function SemilleroProfilePage({ params }: Params) {
  const { slug } = await params
  const profile = await getSemilleroProfile(slug)
  if (!profile) notFound()
  return <ProfileView profile={profile} />
}
