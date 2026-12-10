'use server'

import { headers } from 'next/headers'
import { TEAM_INBOX } from '@/lib/team-inbox'
import { getResend } from '@/lib/email'
import { getClientIp, rateLimit } from '@/lib/rateLimit'
import { createServiceClient } from '@/lib/supabase/server'
import { INTRO_ROLES } from '@/lib/semillero-shared'

export type IntroResult = { ok?: boolean; error?: string }

const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? '').trim().slice(0, max)

// "Quiero conocerlos": llega a Nebbuler, que decide si hace la presentación.
export async function requestIntro(slug: string, _prev: IntroResult, formData: FormData): Promise<IntroResult> {
  // Campo trampa: los bots lo llenan. Se responde OK sin guardar.
  if (str(formData, 'website_hp', 100)) return { ok: true }

  const name = str(formData, 'name', 120)
  const email = str(formData, 'email', 200).toLowerCase()
  const who = str(formData, 'who', 20)
  const org = str(formData, 'org', 120)
  const message = str(formData, 'message', 1000)

  if (name.length < 2) return { error: 'Escribe tu nombre.' }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Revisa tu email.' }
  if (!INTRO_ROLES.some((r) => r.value === who)) return { error: 'Elige quién eres.' }
  if (message.length < 10) return { error: 'Cuéntanos en una o dos líneas por qué quieres conocerlos (mínimo 10 caracteres).' }

  const hour = 60 * 60 * 1000
  const ip = getClientIp(await headers())
  if (!rateLimit(`semillero-intro:ip:${ip}`, 5, hour).allowed || !rateLimit(`semillero-intro:email:${email}`, 3, hour).allowed) {
    return { error: 'Recibimos demasiados envíos seguidos. Inténtalo de nuevo en una hora.' }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = createServiceClient() as any
  const { data: project } = await db.from('sala_semillero').select('id, name').eq('slug', slug).eq('is_active', true).maybeSingle()
  if (!project) return { error: 'No encontramos ese proyecto.' }

  const { error } = await db.from('sala_semillero_intros').insert({
    semillero_id: project.id, name, email, who, org: org || null, message,
  })
  if (error) {
    console.error('[semillero] intro insert failed:', error)
    return { error: 'No pudimos enviar tu mensaje. Inténtalo de nuevo en unos minutos.' }
  }

  // Si el aviso falla, la solicitud ya quedó guardada.
  if (process.env.RESEND_API_KEY) {
    try {
      await getResend().emails.send({
        from: 'Nebbuler <notificaciones@nebbuler.com>',
        to: TEAM_INBOX,
        replyTo: email,
        subject: `Quieren conocer a ${project.name}`,
        text: [
          `${name} <${email}> quiere conocer a "${project.name}" del Semillero.`,
          `Quién es: ${INTRO_ROLES.find((r) => r.value === who)?.label}${org ? ` · ${org}` : ''}`,
          '',
          message,
          '',
          'Responde este correo para hablar con quien lo pidió. Tú decides si haces la presentación.',
        ].join('\n'),
      })
    } catch (err) {
      console.error('[semillero] intro notify failed:', err)
    }
  }
  return { ok: true }
}
