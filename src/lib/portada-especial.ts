import { createServiceClient } from '@/lib/supabase/server'
import { franjaImages, franjaIssues, parseContent, type AssetInfo } from '@/lib/special/content'

export type EspecialPortada = {
  id: string
  title: string
  href: string
  country: string | null
  /** Una imagen, o dos: referencia y resultado. */
  assetIds: string[]
  foco: number
}

/**
 * El especial elegido para la franja de portada, solo si hoy puede verse en público.
 * Devuelve únicamente datos públicos. Ante cualquier fallo, null: la portada sigue en pie.
 */
export async function getEspecialPortada(): Promise<EspecialPortada | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = createServiceClient() as any
    const { data: sel, error } = await db.from('sala_portada_especial').select('post_id').maybeSingle()
    if (error) {
      console.error('[portada-especial]', error.message)
      return null
    }
    if (!sel?.post_id) return null
    const { data: post } = await db.from('sala_posts')
      .select('id, title, slug, country, creator_id, special_content')
      .eq('id', sel.post_id).eq('article_format', 'special')
      .lte('published_at', new Date().toISOString())
      .maybeSingle()
    if (!post) return null
    const [{ data: creator }, { data: assets }] = await Promise.all([
      db.from('sala_creators').select('slug').eq('id', post.creator_id).eq('is_official', true).maybeSingle(),
      db.from('sala_post_assets').select('id, credit, permission').eq('post_id', post.id),
    ])
    const content = parseContent(post.special_content)
    if (!creator?.slug || !post.slug || !content) return null
    const issues = franjaIssues(content, (assets ?? []) as AssetInfo[])
    if (issues.length) {
      console.error('[portada-especial] no se muestra:', issues.join(' '))
      return null
    }
    return {
      id: post.id,
      title: post.title,
      href: `/${creator.slug}/${post.slug}`,
      country: post.country?.trim() || null,
      assetIds: franjaImages(content).map((r) => r.assetId),
      foco: content.settings.franja.foco,
    }
  } catch (err) {
    console.error('[portada-especial]', err)
    return null
  }
}
