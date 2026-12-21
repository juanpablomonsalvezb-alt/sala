# Prompt para Claude Code: sección "Postulaciones al Semillero"

Antes de empezar: copia `postulacion-semillero-referencia.html` a `design/reference/` en el repo. Ese archivo manda sobre cualquier descripción de este texto. Ábrelo en el navegador para verlo (necesita internet para las fuentes).

---

Implementa la sección "Postulaciones al Semillero" en la home de Nebbuler (Next.js 14, TypeScript, Supabase). La referencia visual aprobada es `design/reference/postulacion-semillero-referencia.html`. Debe verse idéntica: no cambies colores, tamaños, ilustraciones, textos ni animaciones. Si algo no se puede reproducir igual, dímelo antes de improvisar.

**Dónde va.** Justo debajo de la sección del Semillero (tarjetas y leyenda "Cómo crece una startup") y antes de Reportes. No toques las otras secciones.

**Qué es.**
- Componente `SemilleroApplyBanner` con prop `theme: "light" | "dark"` (por defecto `light`; ambas versiones están aprobadas).
- Titular "¿Construyes en LATAM? Nebbuler ya cuenta tu región." con LATAM en marcador.
- Siete pegatinas con forma de sello (borde perforado, papel con grano, matasellos, N.º 01 a 07), cada una con su ilustración SVG. Cópialas tal cual de la referencia como SVG inline. Los ids de `<defs>` (hh, hw, vg, gr, pmk) se declaran una sola vez por página.
- Abanico de cinco pegatinas visibles: la central va más grande y muestra dos etiquetas debajo. Al hacer clic en cualquiera, pasa al centro. Giro automático cada 5 s; se pausa con el cursor encima y con foco de teclado, y se desactiva si el usuario tiene `prefers-reduced-motion`.
- Botón "Postular mi startup" de 300 px, con el contador pequeño debajo (nunca más ancho que el botón) y la fecha de cierre.

**Contador.**
- Fecha de cierre en una constante configurable: `2027-01-29T23:59:00-03:00` (viernes 29 de enero de 2027, 23:59 hora de Chile). Ponla en config o en una variable de entorno, no en el componente.
- Renderízalo solo en el cliente tras montar, para evitar errores de hidratación. Actualiza cada segundo.
- Si la fecha ya pasó: oculta el contador y muestra el botón desactivado con el texto "Postulaciones cerradas". Muéstrame cómo queda antes de dejarlo.

**Botón y nebulosa.**
- Al hacer clic, se abre la animación de nebulosa desde el botón (capas con conic-gradient que giran, un núcleo luminoso, estrellas y el texto "Abriendo el formulario…") y luego navega al formulario de postulación con `router.push`. Usa la misma ruta del botón "Postular mi startup" que ya existe en el encabezado.
- Con `prefers-reduced-motion`, navega de inmediato, sin animación.
- Mientras la nebulosa no está activa, sus animaciones van en pausa (animation-play-state) para no gastar CPU.

**Detalles técnicos.**
- Fuentes: Libre Baskerville y Public Sans con las que ya usa el proyecto (next/font). No añadas el `<link>` de Google Fonts.
- El borde perforado usa `mask` con `mask-composite: intersect` y `-webkit-mask-composite: source-in`. Mantén ambas.
- Que el CSS siga el estilo del repo (módulos o Tailwind). Los colores como variables por tema.
- Números y fechas en Public Sans con `tabular-nums`. Nada de monoespaciada.
- Accesibilidad: cada pegatina es un `<button>` con `aria-label`; los SVG decorativos con `aria-hidden`; el foco visible.

**Textos.** Los textos de las pegatinas son una promesa a los fundadores (boletín, fundador destacado, visibilidad ante fondos). No los cambies ni añadas cifras. Si algo debe cambiar, me preguntas.

**Móvil (390 px).** No está diseñado. Primero implementa escritorio idéntico a la referencia. Después propón una versión móvil (por ejemplo, una pegatina centrada con las vecinas asomando y el botón al ancho disponible, máximo 300 px) y muéstrame las capturas antes de dejarla.

**Verificación.** Con Playwright, toma capturas a 1440 y 390 px, en tema claro y oscuro, y compáralas con la referencia. Haz la prueba del clic en el botón. Al final, lista las diferencias que queden y lo que no pudiste reproducir.
