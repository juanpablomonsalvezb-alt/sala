import { describe, expect, it } from 'vitest'
import { botonDe, COLORES_POR_FIGURA, validarStartup, type Formulario } from '../src/lib/startups-seguidas-shared'

describe('botonDe', () => {
  it('prefiere la historia, luego la ficha, luego el sitio', () => {
    expect(botonDe('/a/b', '/radar/semillero/x', 'https://x.com')?.texto).toBe('Conocer su historia')
    expect(botonDe(null, '/radar/semillero/x', 'https://x.com')?.texto).toBe('Ver ficha')
    expect(botonDe(null, null, 'https://x.com')?.texto).toBe('Visitar su sitio')
    expect(botonDe(null, null, null)).toBeNull()
  })
})

describe('validarStartup', () => {
  const base: Formulario = {
    nombre: 'X', pais: 'Chile', sector: 'SaaS', descripcion: 'Hace algo.', dato: '', logoUrl: '', previewUrl: '',
    sitioUrl: 'https://x.com', fichaPath: '', historiaPath: '', figura: 'spot', colores: COLORES_POR_FIGURA.spot, visible: true,
  }
  const con = (p: Partial<Formulario>, ficha = false) => validarStartup({ ...base, ...p }, ficha)

  it('acepta una startup completa y una oculta a medias', () => {
    expect(con({})).toBeNull()
    expect(con({ visible: false, descripcion: '', sitioUrl: '' })).toBeNull()
  })
  it('no deja mostrar sin nombre, descripción o enlace', () => {
    expect(con({ nombre: ' ' })).toMatch(/nombre/)
    expect(con({ descripcion: '' })).toMatch(/descripción/)
    expect(con({ sitioUrl: '' })).toMatch(/enlace/)
    expect(con({ sitioUrl: '' }, true)).toBeNull()
  })
  it('solo admite https o rutas internas', () => {
    for (const sitioUrl of ['http://x.com', 'javascript:alert(1)', 'data:text/html,x', 'x.com']) expect(con({ sitioUrl })).toMatch(/https/)
    for (const ruta of ['//evil.com', '/\\evil.com', 'https://evil.com', 'javascript:x']) {
      expect(con({ fichaPath: ruta })).toMatch(/ruta interna/)
      expect(con({ historiaPath: ruta })).toMatch(/ruta interna/)
    }
  })
  it('rechaza colores y figuras fuera de la lista', () => {
    expect(con({ colores: { ...base.colores, a: 'red;}' } })).toMatch(/color/)
    expect(con({ figura: 'otra' as Formulario['figura'] })).toMatch(/figura/)
  })
})
