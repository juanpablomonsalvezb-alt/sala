import SubscribeWidget from '@/components/newsletter/SubscribeWidget'
import { PolaroidSticker } from '@/components/polaroid-sticker'
import { ArticulosArtwork, RondasArtwork, SemilleroArtwork, PatrocinioArtwork } from '@/components/polaroid-artwork'

// Banner completo del boletín: suscripción + 4 estampillas. Va al final de cada
// columna; la portada usa la versión corta (BoletinFranja).
export default function BoletinCompleto() {
  return (
    <section
      aria-labelledby="h-news"
      className="relative overflow-hidden bg-[#0D0D0D] text-white border-t-[3px] border-sala-accent"
    >
      <svg aria-hidden="true" width={440} height={440} viewBox="0 0 440 440" className="absolute -left-[190px] -top-[200px]">
        <g fill="none" stroke="#E8521A">
          <circle cx={220} cy={220} r={60} strokeOpacity={0.28} />
          <circle cx={220} cy={220} r={110} strokeOpacity={0.2} />
          <circle cx={220} cy={220} r={160} strokeOpacity={0.14} />
          <circle cx={220} cy={220} r={210} strokeOpacity={0.08} />
        </g>
        <circle cx={220} cy={220} r={5} fill="#E8521A" fillOpacity={0.6} />
      </svg>
      <svg aria-hidden="true" width={440} height={440} viewBox="0 0 440 440" className="absolute -right-[190px] -bottom-[230px]">
        <g fill="none" stroke="#E8521A">
          <circle cx={220} cy={220} r={60} strokeOpacity={0.28} />
          <circle cx={220} cy={220} r={110} strokeOpacity={0.2} />
          <circle cx={220} cy={220} r={160} strokeOpacity={0.14} />
          <circle cx={220} cy={220} r={210} strokeOpacity={0.08} />
        </g>
        <circle cx={220} cy={220} r={5} fill="#E8521A" fillOpacity={0.6} />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-[200px] w-[300px]"
        style={{
          backgroundImage: 'radial-gradient(#E8521A 1px, transparent 1.2px)',
          backgroundSize: '14px 14px',
          opacity: 0.22,
          WebkitMaskImage: 'linear-gradient(225deg, #000, transparent 70%)',
          maskImage: 'linear-gradient(225deg, #000, transparent 70%)',
        }}
      />
      <span aria-hidden="true" className="absolute left-[14%] top-[46%] text-sala-accent text-[16px] opacity-70">✱</span>
      <span aria-hidden="true" className="absolute right-[15%] top-[58%] text-sala-accent text-[14px] opacity-60">+</span>

      <div className="relative max-w-[1120px] mx-auto px-6 pt-[30px] pb-[26px] flex flex-col items-center text-center">
        <div className="flex items-center gap-2.5 text-sala-accent text-[11px] font-bold tracking-[0.12em]">
          <span aria-hidden="true" className="w-6 h-px bg-sala-accent" />
          BOLETÍN NEBBULER
          <span aria-hidden="true" className="w-6 h-px bg-sala-accent" />
        </div>
        <h2 id="h-news" className="font-serif font-bold text-white text-[28px] leading-[1.2] tracking-[-0.01em] mt-2.5 max-w-[760px]">
          El venture capital de LATAM,{" "}
          <span className="bg-sala-accent text-[#0D0D0D] px-[0.15em]" style={{ boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>
            cada semana
          </span>{" "}
          en tu correo
        </h2>
        <p className="mt-1.5 font-sans text-[13.5px] text-[#A0A0A0]">
          Rondas, startups y análisis, sin relleno. Gratis y puedes salir cuando quieras.
        </p>

        <div className="mt-3.5">
          <SubscribeWidget darkPill placeholder="tu@correo.com" ctaLabel="Suscribirme" />
        </div>

        <div className="mt-[22px] flex flex-wrap justify-center gap-x-[18px] gap-y-4">
          <PolaroidSticker
            idx={1} seed={7} rotateDeg={-3}
            panelFill="#E8DFCB" innerBorderStroke="#0D0D0D" frameStroke="#0D0D0D" labelFill="#0D0D0D"
            indexLabel="N.º 01" titleText="Artículos"
            captionTitle="Artículos" captionBody="Análisis y columnas de la semana"
          >
            <ArticulosArtwork />
          </PolaroidSticker>
          <PolaroidSticker
            idx={2} seed={14} rotateDeg={2}
            panelFill="#E8521A" innerBorderStroke="#FFF4EC" frameStroke="#0D0D0D" labelFill="#FFF4EC"
            indexLabel="N.º 02" titleText="Rondas"
            captionTitle="Últimas rondas" captionBody="Lo que se levantó, con montos y lead"
          >
            <RondasArtwork />
          </PolaroidSticker>
          <PolaroidSticker
            idx={3} seed={21} rotateDeg={-2}
            panelFill="#1A1A1A" innerBorderStroke="#F3EFE8" frameStroke="#F3EFE8" labelFill="#F3EFE8"
            indexLabel="N.º 03" titleText="Semillero"
            captionTitle="Semillero" captionBody="Startups que recién empiezan"
          >
            <SemilleroArtwork />
          </PolaroidSticker>
          <PolaroidSticker
            idx={4} seed={28} rotateDeg={3}
            panelFill="#A63A0F" innerBorderStroke="#FBEFE6" frameStroke="#F3EFE8" labelFill="#FBEFE6"
            indexLabel="N.º 04" titleText="Patrocinio"
            captionTitle="Patrocinadores" captionBody="Aliados exclusivos de cada edición"
          >
            <PatrocinioArtwork />
          </PolaroidSticker>
        </div>
      </div>
    </section>
  )
}
