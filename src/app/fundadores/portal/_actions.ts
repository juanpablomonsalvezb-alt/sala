'use server'

import { revalidatePath } from 'next/cache'
import { requireFounder, notifyTeam } from '@/lib/fundadores/server'
import { COUNTRIES, MILESTONE_KINDS, TESTER_TASKS, TESTER_ZONES } from '@/lib/fundadores/content'
import { STAGES } from '@/app/fundadores/postular/_stages'

export type ActionResult = { ok?: boolean; error?: string }

function str(formData: FormData, key: string, max: number): string {
  return String(formData.get(key) ?? '').trim().slice(0, max)
}

// El logo solo puede venir de nuestro Storage público (lo sube /api/upload).
function isOwnMediaUrl(value: string): boolean {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!base) return false
  return value.startsWith(`${base}/storage/v1/object/public/media/`)
}

function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

export async function saveStartup(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { db, startup } = await requireFounder()

  const name = str(formData, 'name', 120)
  const founderName = str(formData, 'founder_name', 120)
  const founderRole = str(formData, 'founder_role', 60)
  const country = str(formData, 'country', 60)
  const stage = str(formData, 'stage', 30)
  const sector = str(formData, 'sector', 60)
  const website = str(formData, 'website_url', 300)
  const pitch = str(formData, 'pitch', 600)
  const logo = str(formData, 'logo_url', 500)
  const consent = formData.get('showcase_consent') === 'on'

  if (!name) return { error: 'Escribe el nombre de tu startup.' }
  if (country && !(COUNTRIES as readonly string[]).includes(country)) return { error: 'Elige un país de la lista.' }
  if (stage && !STAGES.some((s) => s.value === stage)) return { error: 'Elige una etapa de la lista.' }
  if (website && !isHttpUrl(website)) return { error: 'El link de la web no es válido. Empieza con https://' }
  if (logo && !isOwnMediaUrl(logo)) return { error: 'No pudimos validar el logo. Súbelo de nuevo.' }

  const { error } = await db
    .from('sala_founder_startups')
    .update({
      name,
      founder_name: founderName || null,
      founder_role: founderRole || null,
      country: country || null,
      stage: stage || null,
      sector: sector || null,
      website_url: website || null,
      pitch: pitch || null,
      logo_url: logo || null,
      showcase_consent: consent,
      updated_at: new Date().toISOString(),
    })
    .eq('id', startup.id)

  if (error) {
    console.error('[founder-portal] saveStartup failed:', error)
    return { error: 'No pudimos guardar los cambios. Inténtalo de nuevo en unos minutos.' }
  }

  await notifyTeam(`Ficha actualizada: ${name}`, [
    `${founderName || 'Un fundador'}${founderRole ? ` (${founderRole})` : ''} guardó la ficha de "${name}".`,
    '',
    `País: ${country || '—'}`,
    `Etapa: ${STAGES.find((s) => s.value === stage)?.label ?? '—'}`,
    `Sector: ${sector || '—'}`,
    `Web: ${website || '—'}`,
    `Logo: ${logo || '—'}`,
    `Autoriza mostrar el perfil: ${consent ? 'Sí' : 'No'}`,
    '',
    pitch || 'Sin descripción todavía.',
    '',
    'Revísala en /dashboard/admin/fundadores.',
  ])

  revalidatePath('/fundadores/portal', 'layout')
  return { ok: true }
}

export async function submitMilestone(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { db, startup } = await requireFounder()

  const kind = str(formData, 'kind', 20)
  const title = str(formData, 'title', 140)
  const body = str(formData, 'body', 2000)

  if (!MILESTONE_KINDS.some((k) => k.value === kind)) return { error: 'Elige el tipo de hito.' }
  if (title.length < 3) return { error: 'Ponle un título corto al hito (mínimo 3 caracteres).' }
  if (body.length < 10) return { error: 'Cuenta qué pasó y por qué importa (mínimo 10 caracteres).' }

  const { error } = await db
    .from('sala_founder_milestones')
    .insert({ startup_id: startup.id, kind, title, body, status: 'enviado' })

  if (error) {
    console.error('[founder-portal] submitMilestone failed:', error)
    return { error: 'No pudimos enviar el hito. Inténtalo de nuevo en unos minutos.' }
  }

  await notifyTeam(`Nuevo hito de ${startup.name}: ${title}`, [
    `${startup.founder_name ?? 'Un fundador'} de "${startup.name}" envió un hito (${kind}).`,
    '',
    title,
    '',
    body,
    '',
    'Revísalo en /dashboard/admin/fundadores.',
  ])

  revalidatePath('/fundadores/portal', 'layout')
  return { ok: true }
}

export async function requestTesters(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { db, startup } = await requireFounder()

  const profile = str(formData, 'profile', 500)
  const zone = str(formData, 'zone', 10)
  const task = str(formData, 'task', 20)
  const quantity = Number(formData.get('quantity'))

  if (profile.length < 5) return { error: 'Describe el perfil de testers que necesitas.' }
  if (!TESTER_ZONES.some((z) => z.value === zone)) return { error: 'Elige la zona.' }
  if (!TESTER_TASKS.some((t) => t.value === task)) return { error: 'Elige qué deben hacer los testers.' }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) return { error: 'La cantidad debe estar entre 1 y 100.' }

  const { error } = await db
    .from('sala_founder_tester_requests')
    .insert({ startup_id: startup.id, profile, zone, task, quantity, status: 'solicitado' })

  if (error) {
    console.error('[founder-portal] requestTesters failed:', error)
    return { error: 'No pudimos enviar la solicitud. Inténtalo de nuevo en unos minutos.' }
  }

  await notifyTeam(`Solicitud de testers de ${startup.name}`, [
    `"${startup.name}" pidió ${quantity} testers.`,
    `Perfil: ${profile}`,
    `Zona: ${zone} · Tarea: ${task}`,
    `País de la startup: ${startup.country ?? '—'}`,
    '',
    'Confirma el precio y coordina en /dashboard/admin/fundadores.',
  ])

  revalidatePath('/fundadores/portal', 'layout')
  return { ok: true }
}
