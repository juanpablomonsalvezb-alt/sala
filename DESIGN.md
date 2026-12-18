# DESIGN.md — Nebbuler

Contrato visual para Claude Code. Léelo completo antes de tocar cualquier componente.
Si algo no está aquí, no lo inventes: pregunta o copia el patrón existente más parecido del sitio.

**Estado de los valores**
- `[ACTUAL]` = observado en el sitio actual (capturas de Sebastián, 14-dic-2026). Tratar como verdad, pero confirmar el valor exacto en `tailwind.config` / `globals.css` y dejarlo como token.
- `[PROPUESTA]` = decisión nueva para acercarnos a la plantilla de referencia E-lab. Calibrar con Playwright (ver sección 12).
- `[MEDIR]` = dato que hay que extraer de la referencia, no adivinar.

---

## 0. Fuente de verdad (leer primero)

La home aprobada vive en `design/reference/home-reference.html` (HTML estático, abrirlo en el navegador). **Esa página manda sobre cualquier otra descripción de este archivo.** Si algo de este documento la contradice, gana la referencia.
Orden de secciones: hero (logo, franja "La Semana en Startups LATAM", rondas | artículo | columnas) → boletín (negro, 4 pegatinas) → fundador destacado → Semillero → Reportes → Patrocinadores → footer oscuro.
Decisiones cerradas por la maqueta: Libre Baskerville + Public Sans (sin monoespaciada); naranja `#E8521A` en rellenos, números grandes y marcador, `#C8420F` para texto pequeño y botones con texto blanco; radios híbridos (panel 24px, portada y tarjeta 12px, imagen interna 8-10px, etiquetas y botones en píldora 999px, tarjeta etiqueta del Semillero con esquina cortada); líneas finas continuas de 1px, sin sombras difusas.
Los textos, cifras, nombres de startups, fundadora, reportes, precios y patrocinadores de la referencia son **de ejemplo**. Nunca van a producción.

---

## 1. Qué es Nebbuler y qué debe sentirse

Revista digital de tecnología y startups de LATAM, con Radar de rondas y un Semillero de startups tempranas.
Tono visual: **revista editorial con pulso de datos**. Autoridad de publicación seria, calidez de papel, un acento naranja que marca lo importante.
No debe parecer: SaaS genérico, plantilla de landing, dashboard frío, "estética IA" (degradados morados, tarjetas de vidrio, ilustraciones planas).

Tres ideas que guían todo:
1. **Serif con carácter para lo que se lee con orgullo** (titulares, nombres, números grandes).
2. **Public Sans pequeña y ordenada para lo que se escanea** (etiquetas, país, sector, estado, fechas, cifras). Sin monoespaciada.
3. **Un solo acento (naranja) usado con disciplina**: marca, resalta, guía el ojo. Nunca decora.

---

## 2. Tipografía `[ACTUAL]`

Dos familias (decisión final tras la maqueta aprobada). No agregar otra.

| Rol | Familia (a confirmar en código) | Uso |
|---|---|---|
| Titulares y marca | Serif tipo **Libre Baskerville** (bold para H1/H2/H3) | Logo "Nebbuler.", H1-H3, nombres de startup, números destacados (01, 02, 03) |
| Texto y UI | Sans humanista tipo **Public Sans** | Párrafos, navegación, botones, texto secundario |
| Etiquetas, fechas y cifras | **Public Sans** (la misma del texto) | Etiquetas en MAYÚSCULAS 10-11px, semibold, tracking .06em. Fechas 11.5-12px gris. Cifras en bold con `font-variant-numeric: tabular-nums` |

Además: **serif en cursiva** (misma familia del titular) para descripciones breves dentro de tarjetas editoriales (ej. la descripción de cada startup en el Semillero).

**Prohibido:** Inter, Roboto, Arial, system-ui como fuente visible, y cualquier fuente nueva sin aprobación.

### Escala tipográfica `[PROPUESTA — calibrar]`
Fluida con `clamp()`. Interlineado ajustado en titulares, cómodo en texto.

| Token | Desktop | Móvil | Peso | Interlineado | Familia |
|---|---|---|---|---|---|
| display (hero) | 64px | 40px | 700 | 1.05 | serif |
| h1 | 56px | 36px | 700 | 1.1 | serif |
| h2 | 40px | 30px | 700 | 1.15 | serif |
| h3 | 28px | 22px | 700 | 1.25 | serif |
| h4 (título de tarjeta) | 22px | 20px | 700 | 1.3 | serif |
| lead (subtítulo bajo H1) | 20px | 18px | 400 | 1.55 | sans |
| body | 16px | 16px | 400 | 1.65 | sans |
| small | 14px | 14px | 400 | 1.5 | sans |
| eyebrow / label | 12px | 12px | 500-600 | 1.2 | mono o sans MAYÚSCULAS |

Reglas:
- Eyebrows y etiquetas: MAYÚSCULAS con `letter-spacing: 0.08em` a `0.14em`.
- Ancho de línea de párrafos: máximo **60-70 caracteres** (`max-width: 36rem` aprox. para lead).
- Un titular nunca tiene más de 3 líneas en desktop. Si pasa, se reescribe o se reduce un escalón.
- Números destacados (01, 02, 03, cifras de rondas) en serif bold naranja.

---

## 3. Color `[ACTUAL]`

Tokens. Nada de hex sueltos en componentes.

| Token | Valor | Uso |
|---|---|---|
| `--ink` | `#0D0D0D` | Fondo oscuro de bloques y footer; texto principal sobre claro |
| `--accent` | `#E8521A` (el botón visible se ve algo más vivo, ~`#FF4D17`: **confirmar el valor real en código y unificar**) | Marca, CTA, eyebrows, numerales, marcador de resaltado, enlaces de acción |
| `--paper` | cálido off-white (`~#F5F2EE`, confirmar) | Fondo base de páginas claras |
| `--kraft` | beige cálido (`~#E8DFCB`, confirmar) | Tarjetas "etiqueta" del Semillero |
| `--surface-dark` | gris casi negro (`~#1E1E1E`) | Tarjetas sobre fondo oscuro, con borde `1px` gris `~#333` |
| `--text-muted-light` | gris cálido medio | Texto secundario sobre claro |
| `--text-muted-dark` | gris `~#9A9A9A` | Texto secundario sobre oscuro |
| `--hairline` | `ink` al 15-20% | Líneas divisorias sobre claro |

Reglas de uso:
- **Proporción:** ~85% neutros (paper/ink/kraft), ~10% texto, **máximo ~5% naranja** por pantalla.
- Naranja permitido en: CTA primario, eyebrow, numerales, marcador de resaltado, estado "Actualizada", enlaces "Ver perfil →", detalle del logo.
- Naranja prohibido en: fondos grandes de sección (salvo el botón de nav "MI ESPACIO"), párrafos, bordes de tarjetas.
- Sin degradados de color. El único degradado permitido es el **brillo cálido tenue** (marrón/ámbar muy oscuro) en una esquina de hero oscuro y el **desvanecido a papel** al final de ese hero. No morados, no azules.
- Contraste mínimo AA (4.5:1 texto normal). El gris de footer actual es muy bajo: subirlo.

---

## 4. Firmas visuales (lo que hace que se vea Nebbuler)

Estos cinco elementos son la identidad. Reutilizarlos, no reinventarlos.

1. **Marcador de resaltado.** Palabra o frase clave del titular sobre bloque naranja sólido, texto blanco, serif, padding horizontal ~`0.15em`, sin radio. Una por titular, máximo dos en la página visible. Ej.: "La Semana en Startups **LATAM**", "¿Tienes una startup o una **idea innovadora**?".
2. **Eyebrow.** Línea corta naranja (o ícono pequeño) + texto en MAYÚSCULAS naranja, 12px, tracking amplio. Va sobre cada titular de sección ("PARA FUNDADORES", "NEBBULER OFICIAL").
3. **Tarjeta etiqueta (tag card) del Semillero.** Fondo `kraft`, esquina superior derecha cortada en diagonal, "agujero" circular pequeño arriba al centro, sombra mínima en el borde inferior. Estructura fija: fila de etiquetas (PAÍS · SECTOR a la izquierda, "● ACTUALIZADA" naranja a la derecha) → línea → logo + nombre en serif bold → descripción en serif cursiva → línea punteada → fila de estado con ícono (planta/brote) + etiqueta mono + enlace naranja "Ver perfil en Nebbuler →".
4. **Tarjeta numerada oscura.** Fondo `surface-dark`, borde 1px gris, numeral naranja serif (01/02/03) a la izquierda, título serif blanco, descripción sans gris. Se apilan en columna con separación uniforme.
5. **Asterisco naranja ✱** como marca de sección editorial junto a un H2 ("✱ Semillero").

Navegación: separadores verticales de 1px entre ítems, ítems con borde, botón final **"MI ESPACIO"** bloque naranja a toda la altura de la barra, texto blanco en mayúsculas. Logo "Nebbuler." con punto naranja y pequeña chispa sobre la N.

---

## 5. Layout, grilla y espaciado

Todo en múltiplos de **4**; los saltos grandes en múltiplos de **8**.

| Token | Valor |
|---|---|
| `space-1…` | 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 |
| Contenedor máx. | `1200px` `[PROPUESTA]`, centrado |
| Márgenes laterales | 24px móvil, 32px tablet, 40px+ desktop |
| Grilla | 12 columnas desktop, 4 móvil; gap 24px |
| Padding vertical de sección | **128px desktop / 80px móvil** `[PROPUESTA — calibrar con E-lab, ver §7]` |
| Entre eyebrow y titular | 16px |
| Entre titular y lead | 20-24px |
| Entre lead y CTA | 32-40px |
| Entre encabezado de sección y su contenido | 48-64px |
| Gap entre tarjetas | 24px (16px móvil) |
| Padding interno de tarjeta | 32px desktop / 24px móvil |

Principios de espacio:
- **El aire es la jerarquía.** Más espacio antes de un titular de sección que después. El ojo debe entender dónde empieza algo nuevo sin mirar el texto.
- Nunca dos secciones consecutivas con el mismo fondo y el mismo patrón. Alternar: papel → oscuro → papel → kraft/papel con tarjetas → footer oscuro.
- Texto alineado a la izquierda. Centrar solo titulares cortos de cierre o CTA final.

---

## 6. Componentes

**Botón primario:** fondo `accent`, texto blanco sans 15-16px semibold, padding `16px 28px`, **radio 0-2px (esquinas rectas)**, flecha `→` a la derecha. Hover: oscurece ~8% y la flecha se desplaza 4px. Sin sombra.
**Botón secundario:** texto `ink` con subrayado 1px y flecha (como "Explorar el Semillero →"). Sin fondo.
**Enlace de acción:** naranja, semibold, con flecha (como "Ver perfil en Nebbuler →").
**Radios:** pendiente de decisión (ver §7.3). Hasta que se decida, no cambiar los radios actuales. Círculos solo para avatares y el "agujero" de la tarjeta etiqueta.
**Bordes:** 1px. Sobre oscuro `~#333`; sobre claro `hairline`. Líneas punteadas 1px para separadores internos de la tarjeta etiqueta.
**Sombras:** casi ninguna. Tarjeta kraft: solo una línea inferior ligeramente más oscura. Nada de sombras difusas grandes.
**Logos de startup en tarjeta:** cuadro 56x56 con borde 1px, fondo blanco, centrado.
**Estados vacíos y cargas:** esqueleto en `kraft`/`hairline`, nunca spinner genérico.

---

## 7. Lo que tomamos de la plantilla de referencia (E-lab, T.PINE, Webflow)

Referencia: land-book.com/websites/91875-e-lab-webflow-ecommerce-website-template. Capturas guardadas en `/design/refs/elab-*.png` (hero, plataforma, cursos destacados, logos, insights, FAQ x2).

> **Cómo leer esta sección.** Las medidas salen de capturas a escalas distintas, así que van como **proporciones y relaciones**, no como píxeles exactos. Los píxeles finales se confirman con Playwright sobre la demo en vivo (§12). Qué copiamos: **estructura, ritmo y jerarquía**. Qué no: paleta azul, tipografía, fotos, ilustraciones, textos.

### 7.1 Lo que hace funcionar a E-lab (observado)

1. **Jerarquía por escala, no por adornos.** Titulares de sección enormes, en negrita y con interlineado casi pegado (~0.95), contra texto pequeño y sobrio. Hay solo 3 tamaños visibles: titular gigante, título de tarjeta (~20-28px) y texto (~14-16px). El contraste entre ellos hace el trabajo.
2. **Mucho aire entre el titular y su contenido, poco aire dentro de los grupos.** Entre el titular de sección y el primer bloque hay ~1.3-1.5x el tamaño del titular. Entre filas del acordeón o entre tarjetas del mismo grupo hay solo ~6-16px. Resultado: cada grupo se lee como una unidad y cada sección como un capítulo.
3. **Capas de superficie.** Fondo base blanco; sobre él, **paneles de gris azulado claro** con esquinas muy redondeadas; sobre el panel, **tarjetas blancas**; y una tarjeta **invertida en negro** para marcar la destacada (la 3.ª de "Featured courses"). Tres niveles, siempre en ese orden.
4. **Hero de pantalla completa con fotografía grande** que sangra por el borde derecho e inferior, titular a la izquierda, y una **fila de 4 tarjetas de cifras** pegada al borde inferior. La cuarta tarjeta es de color de acento y rompe la serie.
5. **Cifras en monoespaciada con barra gris** (`24/7`, `2/8`): el numerador en negro y el resto en gris. Dato pequeño, gran carácter.
6. **Tarjeta flotante** que se superpone a la esquina de una imagen (la tarjeta blanca con gráfico de barras sobre el panel oscuro). Da profundidad sin sombras pesadas.
7. **Etiquetas en píldora** (categoría, "40 Lessons", fecha) sobre fondo blanco o gris, pequeñas, siempre en la parte baja o media de la tarjeta.
8. **Acordeón + tarjeta de contacto fija** en dos columnas (~2/3 y ~1/3). El ícono de acción es un círculo de acento con "+".
9. **Banda de logos:** panel de gris azulado con titular centrado y 6 baldosas blancas iguales, de mismo ancho y alto, con radio generoso.
10. **Navegación flotante en píldoras** sobre el hero, con el CTA en color de acento al final.
11. **Fondo del hero con degradado pastel muy suave** (crema a lila). Es el único degradado de la plantilla.
12. **Imágenes con esquinas redondeadas propias** dentro de tarjetas redondeadas (radio de imagen menor que el de la tarjeta).

### 7.2 Medidas aproximadas (relaciones; confirmar px con Playwright)

| Medida | Relación observada | Valor para Nebbuler `[PROPUESTA]` |
|---|---|---|
| Titular de sección vs. texto | ~3-3.5x el tamaño del texto de tarjeta | h2 40-48px, texto 16px |
| Titular del hero vs. texto | ~4-4.5x | display 64px, lead 18-20px |
| Interlineado de titulares | ~0.95-1.0 | 1.0-1.05 (serif necesita un poco más) |
| Titular → primer bloque | ~1.3-1.5x el tamaño del titular | 64-72px |
| Entre filas de acordeón | ~6-8px | 8px |
| Entre tarjetas de una grilla | ~12-16px | 16px (24 en desktop amplio) |
| Padding interno de tarjeta | ~20-24px | 24px |
| Alto de fila de acordeón | ~4x el texto | 64px |
| Radio de panel / tarjeta / imagen interna | ~28 / ~24 / ~16px | ver decisión 7.3 |
| Baldosas de logos | 6 iguales, radio ~20px, alto ~1.3x el logo | 6 en desktop, 3x2 en móvil |
| Cifras del hero | 4 tarjetas iguales, la última de acento | 4 tarjetas, última naranja |
| Layout de FAQ | columna ~64% + tarjeta ~32%, hueco ~5% | igual |

Pendiente de medir en la demo (`[MEDIR]`): padding vertical exacto entre secciones, ancho máximo del contenedor, duración y easing de animaciones GSAP, altura del footer.

### 7.3 Decisión de estilo: esquinas (RESUELTA: híbrido, ver §0)

E-lab es redondeado y en píldoras; Nebbuler hoy es de esquinas rectas, serif y papel. Mezclarlos sin criterio da un híbrido genérico. Recomendación (**híbrido con regla**):

- **Estructura de E-lab, identidad de Nebbuler.** Copiamos capas, ritmo, proporciones y componentes. Mantenemos serif, naranja, marcador de resaltado, eyebrow y tarjeta etiqueta.
- **Radios:** panel de sección 24px, tarjeta 16px, imagen interna 12px, etiquetas y botones en píldora (999px). La **tarjeta etiqueta del Semillero conserva su esquina cortada** y radio 2px: es la firma.
- **Paleta de capas (reemplaza el gris azulado de E-lab):** base `paper`, panel `kraft` claro o `paper` más oscuro, tarjeta blanca cálida, tarjeta invertida `ink`. Nada azul.
- **Acento:** los elementos azules de E-lab (CTA, "+", tarjeta de cifra destacada) pasan a `--accent` naranja.
- **Titulares:** sin mayúsculas (lista negra); la escala y el interlineado apretado se conservan en serif bold.

Alternativa más conservadora: mantener esquinas rectas y copiar solo estructura y ritmo. Elige una y se actualiza §6 y §11.

### 7.4 Traducción a componentes de Nebbuler

| E-lab | Nebbuler |
|---|---|
| Fila de 4 tarjetas de cifras en el hero | Fila de 4 cifras: rondas de la semana, monto total, startups en el Radar, startups en el Semillero. Cifras en mono, última tarjeta naranja |
| Cifra `24/7` con barra gris | `12/47` en mono (ej. rondas de la semana / del mes) |
| Cursos destacados (3 tarjetas, la 3.ª negra) | Columnas destacadas: 2 claras + 1 invertida (`ink`) para la principal |
| Tarjeta flotante con gráfico sobre la imagen | Tarjeta con monto de la ronda superpuesta a la portada de la columna |
| Insights (3 tarjetas con ilustración, píldora y fecha) | Últimas columnas: portada, titular serif 20-22px, píldora de categoría y fecha en mono |
| Banda "Trusted by" con 6 baldosas | "Inversores y fondos que aparecen en el Radar": 6 baldosas con nombre en texto (sin logos de marca si no hay permiso) |
| FAQ + tarjeta "Ask us anything" | Preguntas para fundadores + tarjeta "Postula tu startup" |
| "A platform designed for success" (texto + panel oscuro con foto) | "Para fundadores": titular + CTA + panel oscuro con tarjetas numeradas |
| Nav en píldoras flotantes | Nav actual con separadores; opcional: píldoras sobre el hero |

## 8. Patrones de página (órdenes de sección)

**Home** (propuesto)
1. Nav
2. Hero: eyebrow + titular con marcador + lead + CTA (+ módulo lateral con 3 tarjetas o última columna destacada)
3. Última columna destacada + 2-3 columnas recientes (tarjetas editoriales)
4. Radar de rondas: cifras grandes en serif naranja + tabla/lista breve de las últimas rondas + enlace al Radar
5. Semillero (fondo papel, título con ✱, tarjetas etiqueta)
6. Bloque oscuro "Para fundadores" (3 tarjetas numeradas + CTA)
7. Newsletter (una línea, un campo, un botón)
8. Footer grande

**Página de columna:** encabezado (eyebrow de categoría, titular serif, bajada, autor/fecha en mono) → portada → cuerpo con ancho de lectura 680-720px → tabla MENCIONADOS → columnas relacionadas → newsletter.

**Radar:** filtros arriba (sector, etapa, país) en mono; tarjetas o filas con monto en serif, país·sector·etapa en mono.

---

## 9. Movimiento

Sobrio y con propósito. Nada se mueve "porque sí".
- Entrada de secciones: fade + desplazamiento vertical de 16-24px, 400-600ms, easing suave (`cubic-bezier(0.22, 1, 0.36, 1)`), una sola vez al entrar en pantalla, con retraso escalonado de 60-80ms entre tarjetas.
- Hover en tarjetas: elevar 2-4px y oscurecer la línea inferior. Sin escalar.
- Respetar `prefers-reduced-motion`: sin desplazamientos, solo cambios de opacidad.
- Sin parallax pesado, sin cursores personalizados, sin animaciones en bucle.

---

## 10. Responsive

Puntos de quiebre: 390 (móvil de referencia), 768, 1024, 1440 (desktop de referencia).
- Móvil: una columna; el módulo de 3 tarjetas pasa debajo del texto; nav colapsa a menú con "MI ESPACIO" visible.
- Tarjetas etiqueta: 1 columna en móvil, 2 en tablet/desktop (3 si hay espacio).
- Ningún texto debajo de 14px salvo etiquetas mono de 12px.
- Áreas táctiles de al menos 44x44px.

---

## 11. Prohibiciones (lista negra)

- Fuentes: Inter, Roboto, Arial, system-ui visibles; Poppins, Montserrat, Space Grotesk.
- Degradados morados/azules, "glassmorphism", sombras grandes y difusas, radios fuera de la escala de §7.3 (nada de tarjetas "burbuja" ni radios inconsistentes entre componentes).
- Íconos de librerías genéricas con relleno de colores; emojis como decoración de interfaz.
- Ilustraciones vectoriales planas genéricas y mockups de dispositivos.
- Más de un color de acento. Naranja como fondo de secciones enteras.
- Tres tarjetas idénticas en fila como único recurso de layout en toda la página.
- Texto centrado en bloques largos; titulares en mayúsculas.
- Lorem ipsum o datos falsos: usar siempre contenido real de Nebbuler.
- Inventar tokens nuevos. Si falta uno, proponerlo y esperar aprobación.

---

## 12. Cómo trabajar con este archivo (proceso para Claude Code)

1. Lee este archivo y las capturas en `/design/refs`.
2. Instala y usa **Playwright MCP**. Después de cada cambio visual: captura a 1440 y a 390, compara con la referencia y lista **5 diferencias concretas** (tamaño, espacio, jerarquía, color, alineación). Corrige y repite.
3. **Medir la referencia:** abre la demo en vivo de E-lab (la URL se guarda en `/design/refs/README.md`) y, con JavaScript en Playwright, extrae `getComputedStyle` de H1/H2/H3, párrafos, botones y tarjetas, y la distancia vertical entre secciones (`getBoundingClientRect`). Rellena la tabla `[MEDIR]` de §7 y propón los valores finales para §5.
4. Convierte los tokens de este archivo en variables (`tailwind.config` + CSS variables). Cero valores sueltos en componentes.
5. Trabaja **una sección por vez**. No pases a la siguiente sin aprobación.
6. Cuando termines una sección, reporta: qué cambió, qué token usaste, qué decisión quedó abierta.

Criterio de "terminado" para una sección: cumple tokens, se ve igual de bien a 1440 y 390, el titular tiene su marcador y su eyebrow, el espaciado respeta §5 y no aparece nada de la lista negra.
