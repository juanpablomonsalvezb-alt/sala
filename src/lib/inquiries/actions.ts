'use server'

import { headers } from 'next/headers'
import { z } from 'zod'
import { getResend } from '@/lib/email'
import { rateLimit, getClientIp } from '@/lib/rateLimit'
import { createServiceClient } from '@/lib/supabase/server'
import { INQUIRY_SERVICES, type InquiryResult, type InquiryService } from './types'

// Solo en el servidor: el destinatario nunca llega al navegador.
const RECIPIENT = process.env.SERVICE_INQUIRIES_EMAIL ?? 'sebamonsalvez05@gmail.com'

const schema = z.object({
  service: z.enum(Object.keys(INQUIRY_SERVICES) as [InquiryService, ...InquiryService[]], {
    error: 'Servicio no válido.',
  }),
  name: z.string().trim().min(2, 'Escribe tu nombre.').max(120),
  email: z.string().trim().toLowerCase().max(200).pipe(z.email('Revisa tu email.')),
  organization: z.string().trim().min(2, 'Escribe tu organización.').max(160),
  role: z.string().trim().max(120),
  message: z.string().trim().min(10, 'El mensaje debe tener al menos 10 caracteres.').max(3000),
})

async function save(data: z.infer<typeof schema>): Promise<boolean> {
  try {
    const { error } = await createServiceClient().from('sala_service_inquiries').insert(data)
    if (error) console.error('[inquiries] insert failed:', error)
    return !error
  } catch (err) {
    console.error('[inquiries] insert failed:', err)
    return false
  }
}

async function notify(data: z.infer<typeof schema>): Promise<boolean> {
  try {
    const { error } = await getResend().emails.send({
      from: 'Nebbuler <notificaciones@nebbuler.com>',
      to: RECIPIENT,
      replyTo: data.email,
      subject: `[Nebbuler] ${INQUIRY_SERVICES[data.service]} — ${data.organization}`.replace(/[\r\n]+/g, ' '),
      text: [
        `Servicio: ${INQUIRY_SERVICES[data.service]}`,
        `Nombre: ${data.name}`,
        `Email: ${data.email}`,
        `Organización: ${data.organization}`,
        `Cargo: ${data.role || '—'}`,
        '',
        data.message,
      ].join('\n'),
    })
    if (error) console.error('[inquiries] email failed:', error)
    return !error
  } catch (err) {
    console.error('[inquiries] email failed:', err)
    return false
  }
}

export async function submitInquiry(formData: FormData): Promise<InquiryResult> {
  // Campo trampa: los bots lo llenan. Respondemos OK sin guardar nada.
  if (String(formData.get('website_hp') ?? '').trim() !== '') return { ok: true }

  const field = (key: string) => String(formData.get(key) ?? '')
  const parsed = schema.safeParse({
    service: field('service'),
    name: field('name'),
    email: field('email'),
    organization: field('organization'),
    role: field('role'),
    message: field('message'),
  })
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const ip = getClientIp(await headers())
  if (!rateLimit(`inquiry:${ip}`, 5, 60 * 60 * 1000).allowed) {
    return { error: 'Demasiadas solicitudes. Intenta más tarde.' }
  }

  // Basta con que uno de los dos canales funcione para no perder la solicitud.
  const [saved, sent] = await Promise.all([save(parsed.data), notify(parsed.data)])
  if (!saved && !sent) {
    return { error: 'No pudimos enviar tu solicitud. Inténtalo de nuevo en unos minutos.' }
  }
  return { ok: true }
}
