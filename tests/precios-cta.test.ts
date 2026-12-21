import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('/precios', () => {
  it('no referencia rutas del sistema de membresías dado de baja', () => {
    const content = readFileSync('src/app/precios/page.tsx', 'utf-8')
    for (const route of ['/abrir', '/suscribirse', '/para-creadores', '/directorio']) {
      expect(content).not.toContain(route)
    }
  })
})
