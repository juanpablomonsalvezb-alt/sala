'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';

type NavItem = {
  label: string
  href: string
  desc: string
  tag?: string
  external?: boolean
}

const EXPLORE_LINKS: NavItem[] = [
  { label: 'Columnas de Founders', href: '/columnas', desc: 'Análisis y opinión de fundadores sobre startups LATAM' },
  { label: 'Radar de Startups', href: '/radar', desc: 'Rondas y startups de LATAM, filtrables por país y sector' },
  { label: 'Semillero', href: '/radar/semillero', desc: 'Proyectos que apenas empiezan, antes de su primera ronda' },
  { label: 'Glosario', href: '/glosario', desc: 'Términos de venture capital y startups explicados' },
  { label: 'Noticias recientes', href: '/noticias', desc: 'El feed completo de Nebbuler Oficial' },
  { label: 'Nebbuler Fundadores', href: '/fundadores', desc: 'Programa de postulación para startups que recién parten en LATAM' },
];

export function ExploreDropdown() {
  return <NavDropdown label="Explorar" title="Categorías" items={EXPLORE_LINKS} />;
}

function NavDropdown({ label, title, items }: { label: string; title: string; items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div
      ref={ref}
      className="relative h-full"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        onClick={() => setOpen(!open)}
        className="h-full flex items-center gap-1 px-5 text-[12px] font-medium tracking-[0.04em] text-[#555] hover:text-[#111] hover:bg-[#F8F7F5] border-r border-[#F0F0F0] transition-colors"
      >
        {label}
        <svg width="10" height="10" viewBox="0 0 10 10" className={`transition-transform ${open ? 'rotate-180' : ''}`}>
          <path d="M2 4L5 7L8 4" stroke="currentColor" strokeWidth="1.2" fill="none" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 bg-white border border-[#E0E0E0] shadow-lg min-w-[320px] z-[60]">
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#999] px-4 pt-3 pb-2">
            {title}
          </p>
          {items.map((item) => {
            const Component = item.external ? 'a' : Link;
            const extraProps = item.external
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {};
            return (
              <Component
                key={item.label}
                href={item.href}
                {...(extraProps as Record<string, string>)}
                className="flex items-start gap-3 px-4 py-3 hover:bg-[#F8F7F5] transition-colors border-t border-[#F5F5F5] group"
                onClick={() => setOpen(false)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-[#222] group-hover:text-[#FF4F00] transition-colors">
                      {item.label}
                    </span>
                    {item.external && (
                      <span className="text-[9px] text-[#999]">↗</span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#888] mt-0.5">{item.desc}</p>
                </div>
                {item.tag && (
                  <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-[#FF4F00]/60 bg-[#FF4F00]/5 px-1.5 py-0.5 shrink-0 mt-0.5">
                    {item.tag}
                  </span>
                )}
              </Component>
            );
          })}
        </div>
      )}
    </div>
  );
}
