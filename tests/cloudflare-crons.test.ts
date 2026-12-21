import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CRONS, runCrons } from '../cloudflare/crons'

const vercel: { crons: { path: string; schedule: string }[] } = JSON.parse(readFileSync('vercel.json', 'utf-8'))
const wrangler = JSON.parse(readFileSync('wrangler.jsonc', 'utf-8'))

describe('tareas programadas en Cloudflare', () => {
  it('cubren exactamente las mismas que en Vercel', () => {
    const days: Record<string, string> = { '0': 'SUN', '1': 'MON' }
    // Dadas de baja al migrar: el bot de Telegram no continúa.
    const retired = ['/api/cron/news-digest', '/api/cron/content-draft']
    const expected = vercel.crons.filter(({ path }) => !retired.includes(path)).map(({ path, schedule }) => {
      const f = schedule.split(' ')
      f[4] = days[f[4]] ?? f[4]
      return `${f.join(' ')} ${path.replace('/api/cron/', '')}`
    })
    const actual = Object.entries(CRONS).flatMap(([s, names]) => names.map((n) => `${s} ${n}`))
    expect(actual.sort()).toEqual(expected.sort())
  })

  it('están declaradas en wrangler.jsonc y apuntan a rutas que existen', () => {
    expect([...wrangler.triggers.crons].sort()).toEqual(Object.keys(CRONS).sort())
    for (const name of Object.values(CRONS).flat()) {
      expect(existsSync(`src/app/api/cron/${name}/route.ts`), name).toBe(true)
    }
  })

  it('llaman a cada ruta con el secreto e informan los fallos', async () => {
    const calls: [string, unknown][] = []
    const env = {
      CRON_SECRET: 's',
      WORKER_SELF_REFERENCE: {
        fetch: async (url: string, init?: RequestInit) => {
          calls.push([url, init?.headers])
          return new Response(null, { status: url.endsWith('post-content-2') ? 500 : 200 })
        },
      },
    }
    await expect(runCrons('0 17 * * *', env)).rejects.toThrow('post-content-2 respondió 500')
    expect(calls).toHaveLength(1)
    expect(calls[0][1]).toEqual({ authorization: 'Bearer s' })
  })
})
