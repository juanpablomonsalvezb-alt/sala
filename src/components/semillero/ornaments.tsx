import type { SemilleroStage } from '@/lib/semillero-shared'

// Etapas dibujadas a mano: semilla, brote, plántula y planta. Trazo simple,
// sin relleno, para que se lean igual de chicas (28 px) que grandes (56 px).
export function StageGlyph({ stage, size = 32, className = '' }: { stage: SemilleroStage; size?: number; className?: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} aria-hidden="true">
      <g {...common}>
        <path d="M5 38h38" />
        <path d="M11 43h4M22 43h5M33 43h4" opacity=".55" />
        {stage === 'idea' && <path d="M24 26c3.2 1.6 4.4 5.6 2.6 8.4-1.6 2.4-5.4 2.4-7 0-1.8-2.8-.6-6.8 2.6-8.4z" />}
        {stage !== 'idea' && <path d={stage === 'prototipo' ? 'M24 38V24' : stage === 'primeros_clientes' ? 'M24 38V15' : 'M24 38V9'} />}
        {stage === 'prototipo' && (
          <>
            <path d="M24 29c-6 0-9.4-3.6-9.6-8.4 5.4-.2 9.4 2.6 9.6 8.4z" />
            <path d="M24 26c5 0 8-3 8.2-7-4.6-.2-8 2.2-8.2 7z" />
          </>
        )}
        {stage === 'primeros_clientes' && (
          <>
            <path d="M24 32c-6.2 0-9.6-3.6-9.8-8.6 5.6-.2 9.6 2.8 9.8 8.6z" />
            <path d="M24 28c5.4 0 8.6-3.2 8.8-7.6-5-.2-8.6 2.4-8.8 7.6z" />
            <path d="M24 21c-4.4 0-7-2.6-7.2-6.2 4.2-.2 7 2 7.2 6.2z" />
          </>
        )}
        {stage === 'operando' && (
          <>
            <path d="M24 33c-6.2 0-9.6-3.6-9.8-8.6 5.6-.2 9.6 2.8 9.8 8.6z" />
            <path d="M24 29c5.4 0 8.6-3.2 8.8-7.6-5-.2-8.6 2.4-8.8 7.6z" />
            <path d="M24 22c-4.8 0-7.6-2.8-7.8-6.6 4.6-.2 7.6 2.2 7.8 6.6z" />
            <path d="M24 18c4 0 6.4-2.4 6.6-5.8-3.8-.2-6.4 1.8-6.6 5.8z" />
            <circle cx="24" cy="7.5" r="2.4" />
          </>
        )}
      </g>
    </svg>
  )
}

// Preview decorativo de "un sitio web": no es la captura real del sitio de la
// startup (eso requeriría scraping), es un motivo ilustrado consistente con la
// marca. El seed solo varía el acento para que las tarjetas no se vean clonadas.
export function WebsitePreviewMock({ seed = '' }: { seed?: string }) {
  const n = seed.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const variant = n % 3

  return (
    <svg aria-hidden="true" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <rect width="320" height="180" fill="#0D0D0D" />
      <rect x="12" y="10" width="296" height="160" rx="6" fill="#FAF8F4" />
      <path d="M12 16a6 6 0 0 1 6-6h284a6 6 0 0 1 6 6v12H12z" fill="#E4DED2" />
      <g fill="#B9B2A2">
        <circle cx="24" cy="19" r="2.5" />
        <circle cx="33" cy="19" r="2.5" />
        <circle cx="42" cy="19" r="2.5" />
      </g>
      <rect x="58" y="14" width="150" height="10" rx="5" fill="#fff" />
      <rect x="24" y="38" width="34" height="5" rx="2" fill="#0D0D0D" />
      <rect x="210" y="39" width="22" height="4" rx="2" fill="#0D0D0D" fillOpacity="0.35" />
      <rect x="240" y="39" width="22" height="4" rx="2" fill="#0D0D0D" fillOpacity="0.35" />
      <rect x="270" y="39" width="22" height="4" rx="2" fill="#0D0D0D" fillOpacity="0.35" />
      <rect x="24" y="66" width="112" height="10" rx="2" fill="#0D0D0D" />
      <rect x="24" y="82" width="92" height="10" rx="2" fill="#0D0D0D" />
      <rect x="24" y="102" width="124" height="4" rx="2" fill="#0D0D0D" fillOpacity="0.35" />
      <rect x="24" y="110" width="100" height="4" rx="2" fill="#0D0D0D" fillOpacity="0.35" />
      <rect x="24" y="126" width="54" height="16" rx="8" fill="#E8521A" />
      <rect x="170" y="56" width="126" height="102" rx="5" fill="#0D0D0D" />
      {variant === 0 && <circle cx="233" cy="96" r="19" fill="#E8521A" />}
      {variant === 1 && <rect x="200" y="74" width="66" height="44" rx="6" fill="#E8521A" />}
      {variant === 2 && (
        <path d="M187 120L212 86L233 104L260 70" stroke="#E8521A" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      )}
      <rect x="190" y="126" width="86" height="6" rx="3" fill="#fff" fillOpacity=".5" />
      <rect x="204" y="138" width="58" height="6" rx="3" fill="#fff" fillOpacity=".3" />
    </svg>
  )
}

// Preview real del sitio de la startup, vía mshots (el servicio de capturas
// de WordPress.com, sin API key). La primera vez que se pide la URL de un
// sitio puede devolver una imagen "default" mientras procesa la captura real
// en segundo plano; de ahí en más queda cacheada. Si no hay sitio, cae al
// mock ilustrado.
export function WebsitePreview({ websiteUrl, seed = '' }: { websiteUrl: string | null; seed?: string }) {
  if (!websiteUrl) return <WebsitePreviewMock seed={seed} />

  const shotUrl = `https://s0.wp.com/mshots/v1/${encodeURIComponent(websiteUrl)}?w=960&h=640`

  return (
    <>
      {/* Mock ilustrado de fondo: si la captura real falla o tarda, igual se ve algo. */}
      <WebsitePreviewMock seed={seed} />
      {/* eslint-disable-next-line @next/next/no-img-element -- hotlink a servicio externo de capturas, no un asset propio */}
      <img
        src={shotUrl}
        alt=""
        loading="lazy"
        className="absolute inset-x-0 bottom-0 top-[22px] h-[calc(100%-22px)] w-full object-cover object-top"
      />
      <div className="absolute inset-x-0 top-0 z-10 flex h-[22px] items-center gap-1.5 bg-[#E4DED2] px-3">
        <span className="h-[6px] w-[6px] rounded-full bg-[#B9B2A2]" />
        <span className="h-[6px] w-[6px] rounded-full bg-[#B9B2A2]" />
        <span className="h-[6px] w-[6px] rounded-full bg-[#B9B2A2]" />
      </div>
    </>
  )
}

// Sello de goma: borde doble, ligeramente girado, como estampado a mano.
export function Stamp({ children, tilt = -2 }: { children: React.ReactNode; tilt?: number }) {
  return (
    <span
      className="inline-block border-[1.5px] border-sala-accent px-2 py-[3px] font-mono text-[10px] font-bold uppercase leading-none tracking-[0.12em] text-sala-accent-dark outline outline-1 outline-offset-[2px] outline-sala-accent/60"
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      {children}
    </span>
  )
}
