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

// Sello de goma: borde doble, ligeramente girado, como estampado a mano.
export function Stamp({ children, tilt = -2 }: { children: React.ReactNode; tilt?: number }) {
  return (
    <span
      className="inline-block border-[1.5px] border-[#FF4F00] px-2 py-[3px] font-mono text-[10px] font-bold uppercase leading-none tracking-[0.12em] text-[#FF4F00] outline outline-1 outline-offset-[2px] outline-[#FF4F00]/60"
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      {children}
    </span>
  )
}

export function catalogLabel(n: number): string {
  return `N.º ${String(n).padStart(3, '0')}`
}
