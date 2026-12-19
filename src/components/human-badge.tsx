/** Etiqueta para perfiles de ejemplo: no son personas reales ni verificadas. */
export function DemoProfileLabel({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-block text-[9px] font-sans font-bold uppercase tracking-[0.14em] text-[#999] border border-[#DEDEDE] px-1.5 py-0.5 ${className}`}
    >
      Perfil de demostración
    </span>
  )
}
