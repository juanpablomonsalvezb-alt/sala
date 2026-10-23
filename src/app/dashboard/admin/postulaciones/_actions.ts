'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

const STATUSES = ['nuevo', 'en_evaluacion', 'aceptado', 'no_por_ahora'] as const
type Status = (typeof STATUSES)[number]

// Revalida en el servidor que quien escribe sea Nebbuler Oficial (RLS también lo exige).
export async function setApplicationStatus(formData: FormData): Promise<void> {
  const id = String(formData.get('id') ?? '')
  const status = String(formData.get('status') ?? '') as Status
  if (!/^[0-9a-f-]{36}$/i.test(id) || !STATUSES.includes(status)) return

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any
  const { data: creator } = await db
    .from('sala_creators')
    .select('is_official')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!creator?.is_official) return

  await db.from('sala_founder_applications').update({ status }).eq('id', id)
  revalidatePath('/dashboard/admin/postulaciones')
}
