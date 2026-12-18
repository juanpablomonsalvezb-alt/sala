// Visual de la señal: una pantalla de radar real, no una metáfora decorativa.
// Los blips son rondas reales del Radar — la barrida es la única animación
// con JS-less CSS (conic-gradient + animate-spin), todo lo demás es estático.
type Blip = { flagEmoji: string; amountLabel: string; startupName: string }

const RING_INSETS = ['10%', '27%', '44%', '61%']

export function RadarSweep({ blips }: { blips: Blip[] }) {
  const items = blips.slice(0, 6)
  const radii = [34, 46, 34, 46, 34, 46]

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]">
      {/* destellos naranjos fuera del disco */}
      <span className="pointer-events-none absolute -top-3 -left-2 text-[14px] text-[#FF4F00] animate-pulse [animation-delay:0.3s]">✦</span>
      <span className="pointer-events-none absolute -bottom-4 -right-1 text-[11px] text-[#FF4F00]/70 animate-pulse [animation-delay:1.1s]">✦</span>

      <div className="relative h-full w-full overflow-hidden rounded-full border border-[#FF4F00]/25 bg-[radial-gradient(circle_at_center,#141414_0%,#0A0A0A_70%)]">
        {RING_INSETS.map((inset) => (
          <div key={inset} className="absolute rounded-full border border-[#FF4F00]/10" style={{ inset }} />
        ))}
        <div className="absolute inset-x-0 top-1/2 h-px bg-[#FF4F00]/10" />
        <div className="absolute inset-y-0 left-1/2 w-px bg-[#FF4F00]/10" />

        {/* la barrida */}
        <div
          className="absolute inset-0 animate-spin [animation-duration:5s] [animation-timing-function:linear]"
          style={{ background: 'conic-gradient(from 0deg, rgba(255,79,0,0.5), rgba(255,79,0,0) 85deg)' }}
        />

        {/* centro */}
        <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF4F00]" />

        {items.map((b, i) => {
          const angle = (360 / items.length) * i - 90
          const radius = radii[i % radii.length]
          const rad = (angle * Math.PI) / 180
          const x = 50 + radius * Math.cos(rad)
          const y = 50 + radius * Math.sin(rad)
          return (
            <div
              key={`${b.startupName}-${i}`}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <span
                className="block h-2 w-2 rounded-full bg-[#FF4F00] animate-pulse"
                style={{ animationDelay: `${i * 0.35}s` }}
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 whitespace-nowrap font-[family-name:var(--font-mono)] text-[10px] text-white/70">
                {b.flagEmoji} {b.amountLabel}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
