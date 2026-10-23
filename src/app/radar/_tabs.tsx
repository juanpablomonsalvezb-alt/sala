import Link from 'next/link'

// Pestañas compartidas del Radar: Rondas (con monto) y Semillero (proyectos que empiezan).
export default function RadarTabs({ active }: { active: 'rondas' | 'semillero' }) {
  const base = 'px-5 py-3 text-[12px] font-bold uppercase tracking-[0.08em] border-b-2 transition-colors'
  const on = 'border-[#FF4F00] text-[#111]'
  const off = 'border-transparent text-[#767676] hover:text-[#111]'
  return (
    <nav className="flex gap-2 mb-10 border-b border-[#DEDEDE]" aria-label="Secciones del Radar">
      <Link href="/radar" className={`${base} ${active === 'rondas' ? on : off}`}>Rondas</Link>
      <Link href="/radar/semillero" className={`${base} ${active === 'semillero' ? on : off}`}>Semillero</Link>
    </nav>
  )
}
