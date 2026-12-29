import Link from 'next/link'
import type { EspecialPortada } from '@/lib/portada-especial'
import css from './franja.module.css'

const src = (id: string, w: number) => `/especiales/media/${id}?w=${w}`

// Las imágenes son decorativas aquí: el enlace ya se nombra con el titular.
const Img = ({ id, foco, className }: { id: string; foco: number; className?: string }) => (
  <img
    className={className} alt="" decoding="async" style={{ objectPosition: `50% ${foco}%` }}
    src={src(id, 640)} srcSet={`${src(id, 320)} 320w, ${src(id, 640)} 640w`} sizes="(max-width: 639px) 130px, 259px"
  />
)

export default function FranjaEspecial({ especial }: { especial: EspecialPortada }) {
  const { title, href, country, assetIds, foco } = especial
  const [before, after] = assetIds
  return (
    <div className={css.wrap}>
      <Link href={href} className={css.franja} aria-label={`Leer el especial: ${title}`} data-franja-especial>
        <svg className={css.curvas} viewBox="0 0 420 136" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <ellipse key={i} cx="440" cy="-30" rx={40 + i * 19} ry={24 + i * 11} transform="rotate(14 440 -30)" />
          ))}
        </svg>
        <span className={css.imagen}>
          <Img id={after ?? before} foco={foco} />
          {after && <><Img id={before} foco={foco} className={css.antes} /><i /></>}
        </span>
        <span className={css.texto}>
          <span className={css.etiqueta}>
            ✦ Especial Nebbuler{country && <span className={css.pais}><span>/</span>{country}</span>}
          </span>
          <span className={css.titulo}>{title}</span>
        </span>
        <span className={css.accion}>
          <span>Leer el especial</span>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#ff9058" strokeWidth="1.4" aria-hidden="true"><path d="M1 11 11 1M3 1h8v8" /></svg>
        </span>
      </Link>
    </div>
  )
}
