// Textos para IG y FB a partir de una columna publicada. Solo creador oficial.

import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient, createServiceClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const maxDuration = 60

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: creator } = await (supabase as any)
    .from('sala_creators')
    .select('is_official')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!creator?.is_official) return NextResponse.json({ error: 'Prohibido' }, { status: 403 })

  const { postId } = await request.json()
  if (!postId) return NextResponse.json({ error: 'postId requerido' }, { status: 400 })

  const service = createServiceClient()
  const { data: post } = await service
    .from('sala_posts')
    .select('title, content, slug, creator_id')
    .eq('id', postId)
    .maybeSingle()
  if (!post) return NextResponse.json({ error: 'Columna no encontrada' }, { status: 404 })

  const { data: author } = await service
    .from('sala_creators')
    .select('slug')
    .eq('id', post.creator_id)
    .maybeSingle()
  const url = post.slug && author?.slug
    ? `https://nebbuler.com/${author.slug}/${post.slug}`
    : 'https://nebbuler.com'
  const body = String(post.content ?? '').replace(/<[^>]+>/g, ' ').slice(0, 12000)

  let message
  try {
    message = await client.messages.create({
    model: 'claude-sonnet-5-5',
    max_tokens: 1500,
    messages: [{
      role: 'user',
      content: `Eres el editor de redes de Nebbuler, medio de divulgación sobre startups, tech y negocios en LATAM. Español neutro, nunca uses "vos". Sin emojis en exceso (máximo 1-2), sin clichés de influencer.

Escribe el texto para acompañar la portada de esta columna en:
- instagram: gancho en la primera línea, 3-5 líneas cortas, cierre invitando a leer ("Link en la bio"), y 4-6 hashtags al final.
- facebook: un poco más largo y explicativo, 2-3 párrafos cortos, termina con el enlace ${url}. Sin hashtags.

Título: ${post.title}

Columna:
${body}

Responde SOLO con JSON: {"instagram": "...", "facebook": "..."}`,
    }],
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: `Claude API: ${msg}` }, { status: 502 })
  }

  const text = message.content[0]?.type === 'text' ? message.content[0].text : ''
  try {
    const json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))
    return NextResponse.json({ instagram: String(json.instagram ?? ''), facebook: String(json.facebook ?? '') })
  } catch {
    return NextResponse.json({ error: 'No se pudo interpretar la respuesta' }, { status: 502 })
  }
}
