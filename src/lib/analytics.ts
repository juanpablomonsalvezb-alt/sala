// Eventos de GA4. No hace nada si Analytics no está cargado (sin NEXT_PUBLIC_GA_ID).
export type GaEvent = 'postular_click' | 'boletin_suscripcion' | 'mencionado_click' | 'startup_seguida_click'

export function trackEvent(name: GaEvent, params?: Record<string, string>) {
  if (typeof window === 'undefined') return
  const w = window as unknown as { gtag?: (...a: unknown[]) => void }
  if (typeof w.gtag === 'function') w.gtag('event', name, params)
}
