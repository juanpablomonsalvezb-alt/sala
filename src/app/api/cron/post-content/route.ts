import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { postOriginalTweet } from '@/lib/x-client'
import { publishLinkedInPost } from '@/lib/linkedin-client'
import { canPublish, incrementRateLimit } from '@/lib/social'
import { getTodayTemplate } from '@/lib/content-posts'
import { isAuthorizedCron } from '@/lib/cron-auth'

function adminClient() {
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key)
}

// Archivos de public/social-images/posters
const POSTERS = [
  'nebbuler_1.png',
  'nebbuler_10.png',
  'nebbuler_2.png',
  'nebbuler_3.png',
  'nebbuler_4.png',
  'nebbuler_5.png',
  'nebbuler_6.png',
  'nebbuler_7.png',
  'nebbuler_8.png',
  'nebbuler_9.png',
  'nebbuler_v2_1.png',
  'nebbuler_v2_10.png',
  'nebbuler_v2_2.png',
  'nebbuler_v2_3.png',
  'nebbuler_v2_4.png',
  'nebbuler_v2_5.png',
  'nebbuler_v2_6.png',
  'nebbuler_v2_7.png',
  'nebbuler_v2_8.png',
  'nebbuler_v2_9.png',
]

export async function GET(req: Request) {
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const supabase = adminClient()
  const today = new Date().toISOString().split('T')[0]

  // Obtener template del día
  const template = getTodayTemplate()

  // Obtener imagen
  let pngBuffer: Buffer | undefined
  let imageUrl: string | undefined

  try {
    const file = POSTERS[Math.floor(Math.random() * POSTERS.length)]
    imageUrl = `https://nebbuler.com/social-images/posters/${file}`
    const res = await fetch(imageUrl)
    if (!res.ok) throw new Error(`No se pudo descargar el afiche (${res.status})`)
    pngBuffer = Buffer.from(await res.arrayBuffer())
  } catch (imgErr) {
    console.error('[post-content] Error procesando imagen:', imgErr)
  }

  const results: { platform: string; ok: boolean; error?: string }[] = []

  // X pausado hasta junio 2026 — cuenta nueva bloqueada
  const xEnabled = process.env.X_ENABLED !== 'false'
  const xLimit = await canPublish('x')
  if (xEnabled && xLimit.ok) {
    try {
      await postOriginalTweet(template.text, pngBuffer)
      await incrementRateLimit('x')
      await supabase.from('social_posted_content').insert({
        platform: 'x', text: template.text, image_url: imageUrl ?? null,
        posted_at: new Date().toISOString(), success: true,
      })
      results.push({ platform: 'x', ok: true })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      await supabase.from('social_posted_content').insert({
        platform: 'x', text: template.text, image_url: imageUrl ?? null,
        posted_at: new Date().toISOString(), success: false, error_message: msg,
      })
      results.push({ platform: 'x', ok: false, error: msg })
    }
  }

  // Publicar en LinkedIn — solo poster, sin texto de template
  const liLimit = await canPublish('linkedin')
  if (liLimit.ok) {
    try {
      await publishLinkedInPost('nebbuler.com', imageUrl?.startsWith('http') ? imageUrl : undefined)
      await incrementRateLimit('linkedin')
      await supabase.from('social_posted_content').insert({
        platform: 'linkedin', text: template.text, image_url: imageUrl ?? null,
        posted_at: new Date().toISOString(), success: true,
      })
      results.push({ platform: 'linkedin', ok: true })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      results.push({ platform: 'linkedin', ok: false, error: msg })
    }
  }

  const anyOk = results.some(r => r.ok)

  return NextResponse.json({
    ok: anyOk,
    text: template.text,
    imageUrl: imageUrl ?? null,
    results,
    postedAt: new Date().toISOString(),
  }, { status: anyOk ? 200 : 500 })
}
