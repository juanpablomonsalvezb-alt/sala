// Logotipo "Nebbuler." renderizado como texto + SVG vectorial — nunca una
// imagen rasterizada. Esto evita el problema de nitidez de un PNG recortado
// (se ve borroso/pixelado en pantallas de alta densidad); el texto usa la
// misma fuente serif del sitio (Libre Baskerville) y escala perfecto a
// cualquier tamaño.
//
// La nebulosa NO va a la izquierda del texto: flota sobre la segunda "b", y
// su punta inferior baja hasta cruzar apenas el ascendente — igual que en el
// logo original (public/nebbuler-logo.png). Las proporciones salen de medir
// ese PNG pixel por pixel, normalizadas contra el alto del texto (TH, del
// ascendente a la línea de base):
//
//              ancho     alto     centro X      base
//   grande     0.480 TH  0.491 TH 0.5276 del    −0.048 TH (entra en el texto)
//   chica      0.245 TH  0.242 TH ancho texto   +0.267 TH
//   cúmulo     0.527 TH  0.557 TH
//
// El SVG se ancla al tramo "b" — no a un porcentaje del ancho total — para
// que no se desalinee si cambia la fuente o el letter-spacing.

// viewBox recortado exactamente al cúmulo, en milésimas de TH.
const STAR_VIEWBOX = "0 0 527 557";

// En Libre Baskerville Bold el alto del texto es 0.835em, así que el cúmulo
// mide 0.527 × 0.835 = 0.4404em de ancho y 0.557 × 0.835 = 0.4649em de alto.
const STAR_W = "0.4404em";
const STAR_H = "0.4649em";

// El centro de la estrella grande cae dentro del viewBox en 0.455 de su
// ancho; desplazamos el SVG para que ese centro quede sobre la "b".
const STAR_OFFSET_X = "-0.3945em";

// Deja la punta inferior cruzando apenas el ascendente de la "b".
const STAR_OFFSET_Y = "1.025em";

const STAR_BIG =
  "M239.9 66 C251.9 250, 299.9 299.1, 479.9 311.4 C299.9 323.7, 251.9 372.8, 239.9 556.8 " +
  "C228 372.8, 180 323.7, 0 311.4 C180 299.1, 228 250, 239.9 66 Z";

const STAR_SMALL =
  "M404.7 0 C410.8 90.7, 435.3 114.9, 527.4 120.9 C435.3 126.9, 410.8 151.1, 404.7 241.8 " +
  "C398.5 151.1, 374 126.9, 282 120.9 C374 114.9, 398.5 90.7, 404.7 0 Z";

export function NebbulerWordmark({
  className = "",
  textClassName = "",
  size = 24,
  variant = "dark",
  accentColor = "#FF4F00",
}: {
  className?: string;
  textClassName?: string;
  size?: number;
  variant?: "dark" | "light";
  accentColor?: string;
}) {
  const textColor = variant === "dark" ? "#121212" : "#FFFFFF";

  return (
    <span
      className={`relative inline-flex items-baseline ${className}`}
      // La nebulosa sobresale por encima de la caja del texto; este padding
      // evita que se recorte dentro de navs con overflow oculto.
      style={{ paddingTop: size * 0.46 }}
    >
      <span
        className={`font-serif font-bold leading-none ${textClassName}`}
        style={{ fontSize: size, color: textColor, letterSpacing: "-0.01em" }}
      >
        Neb
        <span className="relative">
          b
          <svg
            viewBox={STAR_VIEWBOX}
            className="pointer-events-none absolute left-full"
            style={{
              width: STAR_W,
              height: STAR_H,
              marginLeft: STAR_OFFSET_X,
              bottom: STAR_OFFSET_Y,
            }}
            aria-hidden="true"
          >
            <path d={STAR_BIG} fill={accentColor} />
            <path d={STAR_SMALL} fill={accentColor} />
          </svg>
        </span>
        uler
      </span>
      <span
        className="inline-block shrink-0"
        style={{
          width: size * 0.16,
          height: size * 0.16,
          backgroundColor: accentColor,
          marginLeft: size * 0.04,
          // Alineado a la línea de base (como un punto final), no centrado.
          alignSelf: "baseline",
        }}
        aria-hidden="true"
      />
    </span>
  );
}
