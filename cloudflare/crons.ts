// Tareas programadas en Cloudflare. Cada clave debe estar en triggers.crons de wrangler.jsonc.
// Ojo: Cloudflare numera los días 1=domingo, por eso se usan nombres (SUN, MON).
export const CRONS: Record<string, string[]> = {
  "0 2 * * *": ["detect-trends"],
  "0 3 * * *": ["generate-pages"],
  "0 10 * * *": ["detect-opportunities"],
  "0 4 * * SUN": ["refresh-social-accounts"],
  "0 12 * * *": ["post-content"],
  "0 17 * * *": ["post-content-2"],
  "0 22 * * *": ["post-content-3"],
  "0 9 * * MON": ["send-boletin"],
  "0 6 * * *": ["health-check"],
  "0 4 * * *": ["index-new-pages"],
  "0 5 * * *": ["aeo-pulse"],
  "15 3 * * *": ["refresh-mp-tokens"],
  "15 6 * * *": ["health-deep"],
  "30 2 * * *": ["cleanup-rate-limits"],
  "45 3 * * *": ["update-snippets"],
  "0 7 * * *": ["scan-linkedin-targets"],
  "0 8 * * *": ["detect-milestones"],
  "0 11 * * *": ["detect-churn-risk"],
  "0 14 * * *": ["send-churn-saves"],
  "0 13 * * *": ["send-onboarding"],
  "0 15 * * *": ["post-mundial"],
}

type Env = {
  CRON_SECRET?: string
  WORKER_SELF_REFERENCE: { fetch: (url: string, init?: RequestInit) => Promise<Response> }
}

export async function runCrons(cron: string, env: Env) {
  const names = CRONS[cron]
  if (!names) throw new Error(`Cron sin tareas asignadas: ${cron}`)

  const results = await Promise.allSettled(
    names.map(async (name) => {
      const res = await env.WORKER_SELF_REFERENCE.fetch(`https://nebbuler.com/api/cron/${name}`, {
        headers: { authorization: `Bearer ${env.CRON_SECRET}` },
      })
      if (!res.ok) throw new Error(`${name} respondió ${res.status}`)
    })
  )

  const failed = results.flatMap((r) => (r.status === "rejected" ? [String(r.reason)] : []))
  if (failed.length) throw new Error(failed.join("; "))
}
