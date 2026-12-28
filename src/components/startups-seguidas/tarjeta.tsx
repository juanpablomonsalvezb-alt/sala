'use client'

// La tarjeta de la portada. El admin usa este mismo componente para la vista previa.
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Destino, StartupSeguida } from '@/lib/startups-seguidas-shared'
import s from './seccion.module.css'

function Enlace({ href, className, style, onClick, children }: {
  href: string; className: string; style?: CSSProperties; onClick?: () => void; children: ReactNode
}) {
  const props = { className, style, onClick }
  return href.startsWith('/') ? (
    <Link href={href} {...props}>{children}</Link>
  ) : (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
  )
}

/** Imagen que, si falta o no carga, muestra `respaldo`. Nunca queda un ícono roto. */
export function Imagen({ src, alt, respaldo, ...props }: {
  src: string | null; alt: string; respaldo: ReactNode; width?: number; height?: number
}) {
  const [rota, setRota] = useState<string | null>(null)
  const ref = useRef<HTMLImageElement>(null)
  // El error puede ocurrir antes de que React tome el control del HTML del servidor.
  useEffect(() => {
    const img = ref.current
    if (img?.complete && img.naturalWidth === 0) setRota(src)
  }, [src])
  if (!src || rota === src) return <>{respaldo}</>
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src={src} alt={alt} loading="lazy" onError={() => setRota(src)} {...props} />
}

export function Logo({ nombre, url }: { nombre: string; url: string | null }) {
  return (
    <div className={s.logo}>
      <Imagen src={url} alt="" width={48} height={48} respaldo={<span aria-hidden="true">{nombre.trim().charAt(0).toUpperCase()}</span>} />
    </div>
  )
}

function dominio(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return 'sitio'
  }
}

export default function Tarjeta({ item, alPulsar }: { item: StartupSeguida; alPulsar?: (d: Destino) => void }) {
  return (
    <article className={s.tarjeta} style={{ borderColor: item.colores.borde }}>
      <div className={s.vista}>
        <Imagen
          src={item.previewUrl}
          alt={`Vista previa del sitio de ${item.nombre}`}
          respaldo={<div className={s.liso}><Logo nombre={item.nombre} url={item.logoUrl} /></div>}
        />
        {item.sitioUrl && (
          <Enlace href={item.sitioUrl} className={s.etiqueta} onClick={() => alPulsar?.('sitio')}>
            {dominio(item.sitioUrl)} ↗
          </Enlace>
        )}
      </div>
      <div className={s.datos}>
        <div className={s.cabecera}>
          <Logo nombre={item.nombre} url={item.logoUrl} />
          <div>
            <div className={s.meta}>{[item.pais, item.sector].filter(Boolean).join(' · ')}</div>
            <h3>{item.nombre}</h3>
          </div>
        </div>
        <p>{item.descripcion}</p>
        <div className={s.pie}>
          <b>{item.dato}</b>
          {item.boton && (
            <Enlace href={item.boton.href} className={s.boton} style={{ background: item.colores.boton }} onClick={() => alPulsar?.(item.boton!.destino)}>
              {item.boton.texto}
            </Enlace>
          )}
        </div>
      </div>
    </article>
  )
}
