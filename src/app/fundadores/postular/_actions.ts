'use server'

import { headers } from 'next/headers'
import { rateLimit, getClientIp } from '@/lib/rateLimit'
import { createClient } from '@/lib/supabase/server'
import { getResend } from '@/lib/email'
import { STAGES, type Stage } from './_stages'

interface ApplicationResult {
  error?: string
  ok?: boolean
}

function str(formData: FormData, key: string, max: number): string {
  return String(formData.get(key) ?? '').trim().slice(0, max)
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

type Application = {
  fullName: string; email: string; linkedin: string; companyName: string
  stage: string; sector: string; description: string; websiteUrl: string
}

// Aviso al equipo con la postulación completa, para evaluarla desde el correo.
// Si falla, la postulación ya quedó guardada: no se pierde.
async function notifyTeam(a: Application) {
  const to = process.env.FOUNDER_APPLICATIONS_NOTIFY_EMAIL
  if (!to || !process.env.RESEND_API_KEY) return
  try {
    await getResend().emails.send({
      from: 'Nebbuler <notificaciones@nebbuler.com>',
      to,
      replyTo: a.email,
      subject: `Nueva postulación de fundador: ${a.companyName}`,
      text: [
        `${a.fullName} <${a.email}> postuló con "${a.companyName}".`,
        '',
        `Etapa: ${a.stage}`,
        `Sector: ${a.sector || '—'}`,
        `LinkedIn: ${a.linkedin || '—'}`,
        `Web: ${a.websiteUrl || '—'}`,
        '',
        a.description,
        '',
        'Objetivo: responderle en 72 horas. Estado en /dashboard/admin/postulaciones.',
      ].join('\n'),
    })
  } catch (err) {
    console.error('[founder-applications] notify failed:', err)
  }
}

// Acuse de recibo al fundador, con la promesa de respuesta en 72 horas.
async function confirmToApplicant(a: Application) {
  if (!process.env.RESEND_API_KEY) return
  try {
    await getResend().emails.send({
      from: 'Nebbuler <notificaciones@nebbuler.com>',
      to: a.email,
      replyTo: 'hello@nebbuler.com',
      subject: 'Recibimos tu postulación a Nebbuler Fundadores',
      text: `Hola ${a.fullName.split(' ')[0]},\n\nRecibimos la postulación de "${a.companyName}". La revisamos con calma entre todo el equipo y te respondemos en las próximas 72 horas.\n\nNebbuler`,
    })
  } catch (err) {
    console.error('[founder-applications] confirm failed:', err)
  }
}

export async function submitFounderApplication(
  _prev: ApplicationResult,
  formData: FormData
): Promise<ApplicationResult> {
  // Campo trampa: los bots lo llenan. Respondemos OK sin guardar nada.
  if (String(formData.get('website_hp') ?? '').trim() !== '') return { ok: true }

  const fullName = str(formData, 'full_name', 120)
  const email = str(formData, 'email', 200).toLowerCase()
  const linkedin = str(formData, 'linkedin_url', 300)
  const companyName = str(formData, 'company_name', 120)
  const stageRaw = str(formData, 'stage', 30)
  const sector = str(formData, 'sector', 60)
  const description = str(formData, 'description', 1000)
  const websiteUrl = str(formData, 'website_url', 300)
  const consent = formData.get('consent') === 'on'

  if (fullName.length < 2) return { error: 'Escribe tu nombre completo.' }
  if (!isEmail(email)) return { error: 'Revisa tu email.' }
  if (!companyName) return { error: 'Escribe el nombre de tu startup o de tu idea.' }
  if (!STAGES.some((s) => s.value === stageRaw)) return { error: 'Elige en qué etapa estás.' }
  if (description.length < 20) {
    return { error: 'Cuéntanos en unas líneas qué hace o qué quiere resolver (mínimo 20 caracteres).' }
  }
  if (linkedin && !isHttpUrl(linkedin)) return { error: 'El link de LinkedIn no es válido.' }
  if (websiteUrl && !isHttpUrl(websiteUrl)) return { error: 'El link de la web no es válido.' }
  if (!consent) return { error: 'Necesitamos tu consentimiento para evaluar tu postulación.' }

  // Frena el abuso del formulario para enviar correos a terceros.
  // Va después de validar para que un error de tipeo no cuente.
  const hour = 60 * 60 * 1000
  const ip = getClientIp(await headers())
  if (!rateLimit(`fundadores:ip:${ip}`, 5, hour).allowed || !rateLimit(`fundadores:email:${email}`, 2, hour).allowed) {
    return { error: 'Recibimos demasiados envíos seguidos. Inténtalo de nuevo en una hora.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('sala_founder_applications').insert({
    full_name: fullName,
    email,
    linkedin_url: linkedin || null,
    company_name: companyName,
    stage: stageRaw as Stage,
    sector: sector || null,
    description,
    website_url: websiteUrl || null,
    consent: true,
    status: 'nuevo',
  })

  if (error) {
    console.error('[founder-applications] insert failed:', error)
    return { error: 'No pudimos enviar tu postulación. Inténtalo de nuevo en unos minutos.' }
  }

  const application: Application = {
    fullName, email, linkedin, companyName, stage: stageRaw, sector, description, websiteUrl,
  }
  await Promise.all([notifyTeam(application), confirmToApplicant(application)])
  return { ok: true }
}
