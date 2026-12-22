'use client'

import { trackEvent } from '@/lib/analytics'

// Enlace a la web de una empresa mencionada; mide el clic en GA4.
export default function MentionLink({
  href, name, children,
}: { href: string; name: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${name} (abre su sitio web en otra pestaña)`}
      className="hover:opacity-80"
      onClick={() => trackEvent('mencionado_click', { empresa: name })}
    >
      {children}
    </a>
  )
}
