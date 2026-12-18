// Marco "polaroid" decorativo del Boletín — design/refs/home-reference.html líneas 111-114.
// Geometría exacta del marco (perforado, vignette, ruido, puntada, cinta de texto)
// transcripta tal cual y parametrizada solo en lo que varía entre las 4 figuras
// (color de panel, arte interno, colores de texto). El arte interno de cada figura
// se pasa como children: es específico de cada una y no se reutiliza.

const TOP_BOTTOM_X = [8, 24, 40, 56, 72, 88, 104, 120, 136, 152]
const LEFT_RIGHT_Y = [8.3, 25, 41.7, 58.3, 75, 91.7, 108.3, 125, 141.7, 158.3, 175, 191.7]

export function PolaroidSticker({
  idx,
  seed,
  rotateDeg,
  panelFill,
  innerBorderStroke,
  frameStroke,
  labelFill,
  indexLabel,
  titleText,
  captionTitle,
  captionBody,
  children,
}: {
  idx: number
  seed: number
  rotateDeg: number
  panelFill: string
  innerBorderStroke: string
  frameStroke: string
  labelFill: string
  indexLabel: string
  /** Título chico dentro del dibujo (p. ej. "Rondas"); puede diferir del título del figcaption ("Últimas rondas"). */
  titleText: string
  captionTitle: string
  captionBody: string
  children: React.ReactNode
}) {
  const m = `m${idx}`
  const h = `h${idx}`
  const hw = `hw${idx}`
  const v = `v${idx}`
  const g = `g${idx}`
  const pm = `pm${idx}`

  return (
    <figure className="m-0 flex flex-col items-center w-[148px]">
      <div
        style={{ transform: `rotate(${rotateDeg}deg)`, filter: "drop-shadow(0 10px 18px rgba(232,82,26,.18))" }}
      >
        <svg aria-hidden="true" viewBox="0 0 160 200" width={120} height={150} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <mask id={m}>
              <rect width={160} height={200} fill="#fff" />
              {TOP_BOTTOM_X.flatMap((x) => [
                <circle key={`t${x}`} cx={x} cy={0} r={4.6} fill="#000" />,
                <circle key={`b${x}`} cx={x} cy={200} r={4.6} fill="#000" />,
              ])}
              {LEFT_RIGHT_Y.flatMap((y) => [
                <circle key={`l${y}`} cx={0} cy={y} r={4.6} fill="#000" />,
                <circle key={`r${y}`} cx={160} cy={y} r={4.6} fill="#000" />,
              ])}
            </mask>
            <pattern id={h} width={3.6} height={3.6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0V3.6" stroke="#000" strokeWidth={0.9} strokeOpacity={0.28} />
            </pattern>
            <pattern id={hw} width={3.6} height={3.6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0V3.6" stroke="#fff" strokeWidth={0.8} strokeOpacity={0.45} />
            </pattern>
            <radialGradient id={v} cx="50%" cy="48%" r="75%">
              <stop offset="55%" stopColor="#000" stopOpacity={0} />
              <stop offset="100%" stopColor="#000" stopOpacity={0.32} />
            </radialGradient>
            <filter id={g} x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={seed} />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <path id={pm} d="M118 164m-13.5 0a13.5 13.5 0 1 1 27 0a13.5 13.5 0 1 1 -27 0" />
          </defs>
          <g mask={`url(#${m})`}>
            <rect width={160} height={200} fill="#F4EFE6" />
            <rect x={0.5} y={0.5} width={159} height={199} fill="none" stroke="#CFC6B4" />
            <rect x={12} y={12} width={136} height={176} fill={panelFill} />

            {children}

            <rect x={12} y={12} width={136} height={176} fill={`url(#${v})`} />
            <rect
              x={12} y={12} width={136} height={176}
              filter={`url(#${g})`} opacity={0.17} style={{ mixBlendMode: "multiply" }}
            />
            <rect
              x={17.5} y={17.5} width={125} height={165}
              fill="none" stroke={innerBorderStroke} strokeOpacity={0.38} strokeWidth={0.9}
            />
            <g fill="none" stroke={frameStroke} strokeOpacity={0.5} strokeWidth={1}>
              <circle cx={118} cy={164} r={17} />
              <circle cx={118} cy={164} r={10} />
              <path d="M62 154q6-5 12 0t12 0t12 0t12 0M62 162q6-5 12 0t12 0t12 0t12 0M62 170q6-5 12 0t12 0t12 0t12 0" />
            </g>
            <text fontFamily="Public Sans,sans-serif" fontSize={4.3} fontWeight={700} letterSpacing={0.5} fill={frameStroke} fillOpacity={0.6}>
              <textPath href={`#${pm}`} startOffset="0">NEBBULER · LATAM · 2026 · NEBBULER ·</textPath>
            </text>
            <text x={24} y={36} fontFamily="Libre Baskerville,Georgia,serif" fontSize={14.5} fill={labelFill}>
              {titleText}
            </text>
            <text x={24} y={178} fontFamily="Public Sans,sans-serif" fontSize={6} fontWeight={700} letterSpacing={1.1} fill={labelFill} fillOpacity={0.8}>
              NEBBULER
            </text>
            <text x={136} y={178} textAnchor="end" fontFamily="Public Sans,sans-serif" fontSize={6.5} fontWeight={700} fill={labelFill} fillOpacity={0.8}>
              {indexLabel}
            </text>
          </g>
        </svg>
      </div>
      <figcaption className="mt-2 text-center">
        <div className="text-[12.5px] font-semibold text-white">{captionTitle}</div>
        <div className="text-[11px] leading-[1.35] text-[#A0A0A0] mt-0.5">{captionBody}</div>
      </figcaption>
    </figure>
  )
}
