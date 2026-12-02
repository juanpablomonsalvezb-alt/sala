'use server'

import { randomBytes } from 'crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getResend } from '@/lib/email'
import { requireOfficial } from '@/lib/fundadores/server'
import { FOUNDER, FOUNDER_URL } from '@/lib/founder'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://nebbuler.com'
const UUID = /^[0-9a-f-]{36}$/i
const MILESTONE_STATUSES = ['enviado', 'en_revision', 'columna', 'boletin', 'descartado']
const TESTER_STATUSES = ['solicitado', 'confirmado', 'en_curso', 'entregado', 'cancelado']

function newToken(): string {
  return randomBytes(32).toString('base64url')
}

function inviteUrl(token: string): string {
  return `${BASE_URL}/fundadores/portal/acceso?token=${encodeURIComponent(token)}`
}

function esc(v: string): string {
  return v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function inviteHtml(first: string, startup: string, url: string): string {
  return `<div style="background:#F4F3F0;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#14161A;">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:8px;padding:32px;">
<img src="${BASE_URL}/nebbuler-logo.png" width="180" alt="Nebbuler" style="display:block;height:auto;margin:0 0 24px;">
<p style="margin:0 0 20px;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#FF4F00;">Nebbuler Fundadores &middot; Beta</p>
<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Hola ${esc(first)},</p>
<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Soy ${esc(FOUNDER.name)}, fundador de Nebbuler. Leí la postulación de <strong>${esc(startup)}</strong> y me gustaría que formes parte de Nebbuler Fundadores.</p>
<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Desde tu acceso personal puedes completar la ficha de tu startup y enviarme hitos para publicarlos.${FOUNDER.email ? ' Si algo no funciona o tienes una idea, responde este correo.' : ''}</p>
<p style="margin:0 0 24px;"><a href="${url}" style="display:inline-block;background:#FF4F00;color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px;padding:12px 22px;border-radius:6px;">Entrar al portal</a></p>
<div style="background:#F4F3F0;border-left:3px solid #C8A96A;padding:12px 16px;margin:0 0 20px;font-size:14px;line-height:1.6;">
<strong>Estamos en fase beta.</strong> Estoy construyendo el portal junto a las primeras startups. Testers, convocatorias y guías por país llegarán pronto, y tu feedback me ayuda a darle forma.
</div>
<p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#555;">El link es de un solo uso y vale 30 días. Te pedirá iniciar sesión o crear una cuenta.</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="border-top:1px solid #E5E5E5;padding-top:16px;margin-top:8px;width:100%;"><tr><td style="padding-top:16px;">
<p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:18px;color:#14161A;">${esc(FOUNDER.name)}</p>
<p style="margin:2px 0 0;font-size:13px;color:#555;">Fundador y editor, Nebbuler &middot; <a href="${FOUNDER_URL}" style="color:#14161A;">Mis columnas</a></p>
</td></tr></table>
</div></div>`
}

async function sendInvite(to: string, founderName: string, startupName: string, token: string) {
  if (!process.env.RESEND_API_KEY) return false
  const first = founderName.split(' ')[0]
  try {
    await getResend().emails.send({
      from: `${FOUNDER.name} · Nebbuler <notificaciones@nebbuler.com>`,
      ...(FOUNDER.email ? { replyTo: FOUNDER.email } : {}),
      to,
      subject: `${startupName} fue seleccionada para Nebbuler Fundadores`,
      html: inviteHtml(first, startupName, inviteUrl(token)),
      text: [
        `Hola ${first},`,
        '',
        `Soy ${FOUNDER.name}, fundador de Nebbuler. Leí la postulación de "${startupName}" y me gustaría que formes parte de Nebbuler Fundadores.`,
        '',
        'Nebbuler Fundadores está en fase beta: estoy construyendo el portal junto a las primeras startups, así que algunas secciones (testers, convocatorias y guías por país) aún están por llegar. Tu feedback me ayuda a darle forma.',
        '',
        `Desde tu acceso personal puedes completar la ficha de tu startup y enviarme hitos para publicarlos.${FOUNDER.email ? ' Si algo no funciona o tienes una idea, responde este correo.' : ''}`,
        '',
        inviteUrl(token),
        '',
        'El link es de un solo uso y vale 30 días. Te pedirá iniciar sesión o crear una cuenta.',
        '',
        FOUNDER.name,
        `Fundador y editor, Nebbuler · ${FOUNDER_URL}`,
      ].join('\n'),
    })
    return true
  } catch (err) {
    console.error('[founder-portal] invite email failed:', err)
    return false
  }
}

// Aprueba la postulación y envía (o reenvía) la invitación al portal.
export async function approveAndInvite(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '')
  if (!UUID.test(id)) return
  const { admin } = await requireOfficial()

  const { data: app } = await admin
    .from('sala_founder_applications')
    .select('id, full_name, email, company_name, stage, sector, website_url, description')
    .eq('id', id)
    .maybeSingle()
  if (!app) return

  const token = newToken()
  const { data: existing } = await admin
    .from('sala_founder_startups')
    .select('id, owner_user_id')
    .eq('application_id', id)
    .maybeSingle()

  // Ya reclamada: no se pisa al dueño.
  if (existing?.owner_user_id) {
    await admin.from('sala_founder_applications').update({ status: 'aceptado' }).eq('id', id)
    revalidatePath('/dashboard/admin/postulaciones')
    return
  }

  // Primero el correo: solo si salió se guarda el token e invited_at,
  // así invited_at es la fecha real de envío.
  const sent = await sendInvite(app.email, app.full_name, app.company_name, token)
  await admin.from('sala_founder_applications').update({ status: 'aceptado' }).eq('id', id)
  if (!sent) {
    revalidatePath('/dashboard/admin/postulaciones')
    redirect(`/dashboard/admin/postulaciones?envio=fallo&id=${id}`)
  }

  const invitedAt = new Date().toISOString()
  if (existing) {
    await admin.from('sala_founder_startups').update({ invite_token: token, invited_at: invitedAt, invite_email: app.email }).eq('id', existing.id)
  } else {
    await admin.from('sala_founder_startups').insert({
      application_id: id,
      invite_token: token,
      invite_email: app.email,
      invited_at: invitedAt,
      name: app.company_name,
      founder_name: app.full_name,
      founder_role: 'Fundador',
      stage: app.stage,
      sector: app.sector,
      website_url: app.website_url,
      pitch: String(app.description ?? '').slice(0, 600),
    })
  }

  revalidatePath('/dashboard/admin/postulaciones')
  revalidatePath('/dashboard/admin/fundadores')
  redirect(`/dashboard/admin/postulaciones?envio=ok&id=${id}`)
}

// Startup de prueba para el propio equipo: queda ya asignada a quien la crea.
export async function createTestStartup(): Promise<void> {
  const { user, admin } = await requireOfficial()
  const { data: existing } = await admin
    .from('sala_founder_startups')
    .select('id')
    .eq('owner_user_id', user.id)
    .maybeSingle()
  if (!existing) {
    await admin.from('sala_founder_startups').insert({
      owner_user_id: user.id,
      claimed_at: new Date().toISOString(),
      name: 'Startup de prueba',
      founder_name: 'Equipo Nebbuler',
      founder_role: 'Fundador',
      country: 'Argentina',
      stage: 'prototipo',
    })
  }
  revalidatePath('/dashboard/admin/fundadores')
}

export async function setMilestoneStatus(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '')
  const status = String(formData.get('status') ?? '')
  const note = String(formData.get('team_note') ?? '').trim().slice(0, 1000)
  if (!UUID.test(id) || !MILESTONE_STATUSES.includes(status)) return
  const { admin } = await requireOfficial()
  await admin
    .from('sala_founder_milestones')
    .update({ status, team_note: note || null, updated_at: new Date().toISOString() })
    .eq('id', id)
  revalidatePath('/dashboard/admin/fundadores')
}

export async function setTesterStatus(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '')
  const status = String(formData.get('status') ?? '')
  const note = String(formData.get('team_note') ?? '').trim().slice(0, 1000)
  if (!UUID.test(id) || !TESTER_STATUSES.includes(status)) return
  const { admin } = await requireOfficial()
  await admin
    .from('sala_founder_tester_requests')
    .update({ status, team_note: note || null })
    .eq('id', id)
  revalidatePath('/dashboard/admin/fundadores')
}
