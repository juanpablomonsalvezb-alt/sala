export type Figura = 'archinode' | 'barkley' | 'inspectars' | 'spot'
export type Colores = { a: string; b: string; k: string; g: string; pestana: string; boton: string; borde: string }
export type Destino = 'historia' | 'ficha' | 'sitio'

export type StartupSeguida = {
  slug: string
  nombre: string
  pais: string
  sector: string
  descripcion: string
  dato: string
  logoUrl: string | null
  previewUrl: string | null
  sitioUrl: string | null
  figura: Figura
  colores: Colores
  boton: { texto: string; href: string; destino: Destino } | null
}

/** Historia publicada > ficha > sitio. Sin ninguno de los tres no hay botón. */
export function botonDe(historia: string | null, ficha: string | null, sitio: string | null): StartupSeguida['boton'] {
  if (historia) return { texto: 'Conocer su historia', href: historia, destino: 'historia' }
  if (ficha) return { texto: 'Ver ficha', href: ficha, destino: 'ficha' }
  if (sitio) return { texto: 'Visitar su sitio', href: sitio, destino: 'sitio' }
  return null
}

export const FIGURAS: { value: Figura; label: string }[] = [
  { value: 'archinode', label: 'Torre' },
  { value: 'barkley', label: 'Libro abierto' },
  { value: 'inspectars', label: 'Casa' },
  { value: 'spot', label: 'Marcador de lugar' },
]

export const COLORES_POR_FIGURA: Record<Figura, Colores> = {
  archinode: { a: '#FFF1DC', b: '#7F9CBB', k: '#FFA02E', g: '#3E5A7A', pestana: '#EFEAE1', boton: '#E8521A', borde: '#5A5650' },
  barkley: { a: '#FFC24B', b: '#8B45F5', k: '#22D3EE', g: '#5A23B0', pestana: '#FFC24B', boton: '#FFC24B', borde: '#5C4A86' },
  inspectars: { a: '#FFF0B8', b: '#D9A514', k: '#FFFFFF', g: '#77560C', pestana: '#F2C230', boton: '#F2C230', borde: '#6B5A22' },
  spot: { a: '#C9D8FF', b: '#3566FF', k: '#FF7A45', g: '#1C3FB8', pestana: '#8FAEFF', boton: '#8FAEFF', borde: '#3A4F8F' },
}

export const NOMBRES_COLOR: Record<keyof Colores, string> = {
  a: 'Nebulosa: principal', b: 'Nebulosa: secundario', k: 'Nebulosa: acento', g: 'Nebulosa: resplandor',
  pestana: 'Pestaña activa', boton: 'Botón', borde: 'Borde de la tarjeta',
}

// "recomendado" es lo que cabe sin agrandar la tarjeta en escritorio; "max" es el tope.
export const LIMITES = {
  nombre: { recomendado: 24, max: 80 },
  pais: { recomendado: 18, max: 40 },
  sector: { recomendado: 24, max: 40 },
  descripcion: { recomendado: 160, max: 200 },
  dato: { recomendado: 34, max: 80 },
} as const

export type Formulario = {
  nombre: string
  pais: string
  sector: string
  descripcion: string
  dato: string
  logoUrl: string
  previewUrl: string
  sitioUrl: string
  fichaPath: string
  historiaPath: string
  figura: Figura
  colores: Colores
  visible: boolean
}

export const esHttps = (v: string) => {
  try {
    const u = new URL(v)
    return u.protocol === 'https:' && u.hostname.includes('.') && !/\s/.test(v)
  } catch {
    return false
  }
}
// Una sola barra al inicio: "//otro.com" y "/\otro.com" salen del sitio.
export const esRutaInterna = (v: string) => /^\/[^/\\\s][^\\\s]*$/.test(v)

/** Errores de formato. `hayFicha` indica si existe ficha (propia o heredada del Semillero). */
export function validarStartup(f: Formulario, hayFicha: boolean): string | null {
  if (!f.nombre.trim()) return 'El nombre es obligatorio.'
  for (const [campo, { max }] of Object.entries(LIMITES)) {
    if (f[campo as keyof typeof LIMITES].length > max) return `El campo "${campo}" supera los ${max} caracteres.`
  }
  if (f.sitioUrl && !esHttps(f.sitioUrl)) return 'El sitio web debe ser una dirección https:// válida.'
  if (f.fichaPath && !esRutaInterna(f.fichaPath)) return 'La ficha debe ser una ruta interna, como /radar/semillero/nombre.'
  if (f.historiaPath && !esRutaInterna(f.historiaPath)) return 'La historia debe ser una ruta interna, como /autor/titulo.'
  if (!FIGURAS.some((x) => x.value === f.figura)) return 'Elige una figura.'
  if (Object.keys(NOMBRES_COLOR).some((k) => !/^#[0-9a-f]{6}$/i.test(f.colores[k as keyof Colores] ?? ''))) {
    return 'Cada color debe tener el formato #RRGGBB.'
  }
  if (f.visible) {
    if (!f.descripcion.trim()) return 'Para mostrarla falta la descripción.'
    if (!f.sitioUrl && !f.historiaPath && !f.fichaPath && !hayFicha) return 'Para mostrarla falta un enlace: sitio web, ficha o historia.'
  }
  return null
}
