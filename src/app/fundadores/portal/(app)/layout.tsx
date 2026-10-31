import type { Metadata } from 'next'
import { requireFounder } from '@/lib/fundadores/server'
import PortalShell from '../_components/PortalShell'

export const metadata: Metadata = {
  title: 'Portal de fundadores — Nebbuler',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const { startup } = await requireFounder()
  return (
    <PortalShell startupName={startup.name} founderName={startup.founder_name}>
      {children}
    </PortalShell>
  )
}
