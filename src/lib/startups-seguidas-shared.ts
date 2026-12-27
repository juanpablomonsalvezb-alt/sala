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
