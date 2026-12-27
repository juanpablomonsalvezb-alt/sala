import { describe, expect, it } from 'vitest'
import { botonDe } from './startups-seguidas-shared'

describe('botonDe', () => {
  it('prefiere la historia, luego la ficha, luego el sitio', () => {
    expect(botonDe('/a/b', '/radar/semillero/x', 'https://x.com')?.texto).toBe('Conocer su historia')
    expect(botonDe(null, '/radar/semillero/x', 'https://x.com')?.texto).toBe('Ver ficha')
    expect(botonDe(null, null, 'https://x.com')?.texto).toBe('Visitar su sitio')
    expect(botonDe(null, null, null)).toBeNull()
  })
})
