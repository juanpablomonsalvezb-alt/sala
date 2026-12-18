// Plantilla única del boletín: una función render que devuelve html y texto.
// Tablas + estilos inline, 600 px, para que se vea igual en Gmail, Outlook y
// Apple Mail. Los botones son tablas (no imágenes) y toda imagen lleva alt.

export const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://nebbuler.com').replace(/\/$/, '')

// Marcador que se reemplaza por el enlace de baja firmado de cada suscriptor.
export const UNSUBSCRIBE_PLACEHOLDER = '{{UNSUBSCRIBE_URL}}'

const ACCENT = '#E8521A'
const BG = '#0D0D0D'
const CARD = '#1A1A1A'
const BORDER = '#2C2C2C'
const TEXT = '#F2F2F2'
const MUTED = '#A8A8A8'
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
const SERIF = "Georgia,'Times New Roman',serif"

export type NewsletterItemType = 'columna' | 'radar' | 'semillero'

export type NewsletterItem = {
  type: NewsletterItemType
  id: string
  /** Título de la columna o nombre de la startup. */
  title: string
  /** Texto corto editable (máx. 160 caracteres). */
  blurb: string
  /** Enlace absoluto, sin UTM (se agregan al renderizar). */
  url: string
  /** Portada (columnas) o logo (startups). Null = imagen por defecto / avatar. */
  imageUrl: string | null
  flag?: string
  country?: string
  amount?: string
  stage?: string
  sector?: string
}

export type NewsletterSponsor = { name: string; url: string; text: string; logoUrl?: string }

export type RenderParams = {
  number: number
  subject: string
  preheader: string
  intro: string
  items: NewsletterItem[]
  sponsor?: NewsletterSponsor | null
  /** URL de baja ya firmada, o UNSUBSCRIBE_PLACEHOLDER. */
  unsubscribeUrl: string
  /** Variante del correo de bienvenida: sin número de edición ni compartir. */
  variant?: 'edition' | 'welcome'
}

export const MAX_BLURB = 160

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function absoluteUrl(u: string): string {
  if (/^https?:\/\//i.test(u)) return u
  return `${BASE_URL}${u.startsWith('/') ? '' : '/'}${u}`
}

export function withUtm(url: string, number: number, variant: 'edition' | 'welcome' = 'edition'): string {
  try {
    const u = new URL(absoluteUrl(url))
    u.searchParams.set('utm_source', 'newsletter')
    u.searchParams.set('utm_medium', 'email')
    u.searchParams.set('utm_campaign', variant === 'welcome' ? 'bienvenida' : `edicion-${number}`)
    return u.toString()
  } catch {
    return url
  }
}

export function webUrl(number: number): string {
  return `${BASE_URL}/boletin/${number}`
}

function cover(item: NewsletterItem): string {
  return item.imageUrl ? absoluteUrl(item.imageUrl) : `${BASE_URL}/og-default-v2.png`
}

function logo(item: NewsletterItem): string {
  return item.imageUrl ? absoluteUrl(item.imageUrl) : `${BASE_URL}/api/avatar?name=${encodeURIComponent(item.title)}`
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${ACCENT}" style="border-radius:6px;">
<a href="${esc(href)}" target="_blank" style="display:inline-block;padding:11px 22px;font-family:${FONT};font-size:14px;font-weight:bold;line-height:1;color:#FFFFFF;text-decoration:none;border-radius:6px;">${esc(label)}</a>
</td></tr></table>`
}

function sectionTitle(label: string, subtitle?: string): string {
  return `<tr><td style="padding:36px 32px 14px;border-top:1px solid ${BORDER};">
<p style="margin:0;font-family:${FONT};font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${ACCENT};">${esc(label)}</p>
${subtitle ? `<p style="margin:6px 0 0;font-family:${SERIF};font-size:20px;line-height:1.35;color:${TEXT};">${esc(subtitle)}</p>` : ''}
</td></tr>`
}

// Enlace de cierre de sección ("Ver todo el Radar"), con botón a prueba de balas.
function sectionFooter(href: string, label: string): string {
  return `<tr><td style="padding:6px 32px 4px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="border:1px solid ${ACCENT};border-radius:6px;">
<a href="${esc(href)}" target="_blank" style="display:inline-block;padding:10px 20px;font-family:${FONT};font-size:13px;font-weight:bold;line-height:1;color:${ACCENT};text-decoration:none;border-radius:6px;">${esc(label)} &rarr;</a>
</td></tr></table></td></tr>`
}

function columnCard(it: NewsletterItem, number: number, variant: 'edition' | 'welcome'): string {
  const href = withUtm(it.url, number, variant)
  return `<tr><td style="padding:0 32px 20px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${CARD};border:1px solid ${BORDER};border-radius:8px;">
<tr><td style="font-size:0;line-height:0;"><a href="${esc(href)}" target="_blank"><img src="${esc(cover(it))}" width="536" alt="Portada: ${esc(it.title)}" style="display:block;width:100%;max-width:536px;height:auto;border:0;border-radius:8px 8px 0 0;"></a></td></tr>
<tr><td style="padding:18px 20px 20px;">
<a href="${esc(href)}" target="_blank" style="font-family:${SERIF};font-size:21px;line-height:1.3;font-weight:bold;color:${TEXT};text-decoration:none;">${esc(it.title)}</a>
${it.blurb ? `<p style="margin:10px 0 16px;font-family:${FONT};font-size:14px;line-height:1.6;color:${MUTED};">${esc(it.blurb)}</p>` : '<div style="height:14px;"></div>'}
${button(href, 'Leer columna')}
</td></tr></table></td></tr>`
}

function startupRow(it: NewsletterItem, number: number, variant: 'edition' | 'welcome'): string {
  const href = withUtm(it.url, number, variant)
  const place = [it.flag, it.country].filter(Boolean).join(' ')
  const meta = [place, it.type === 'radar' ? it.amount : null, it.stage, it.sector].filter(Boolean).join(' · ')
  return `<tr><td style="padding:0 32px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${CARD};border:1px solid ${BORDER};border-radius:8px;"><tr>
<td width="56" valign="top" style="padding:16px 0 16px 16px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#FFFFFF" style="background:#FFFFFF;border-radius:10px;padding:4px;font-size:0;line-height:0;">
<a href="${esc(href)}" target="_blank"><img src="${esc(logo(it))}" width="56" height="56" alt="Logo de ${esc(it.title)}" style="display:block;width:56px;height:56px;object-fit:contain;border:0;border-radius:6px;"></a>
</td></tr></table></td>
<td valign="top" style="padding:16px 16px 16px 14px;">
<a href="${esc(href)}" target="_blank" style="font-family:${FONT};font-size:16px;font-weight:bold;color:${TEXT};text-decoration:none;">${esc(it.title)}</a>
${meta ? `<p style="margin:4px 0 0;font-family:${FONT};font-size:12px;line-height:1.5;color:${ACCENT};">${esc(meta)}</p>` : ''}
${it.blurb ? `<p style="margin:6px 0 0;font-family:${FONT};font-size:13px;line-height:1.55;color:${MUTED};">${esc(it.blurb)}</p>` : ''}
</td></tr></table></td></tr>`
}

export function renderNewsletter(p: RenderParams): { html: string; text: string } {
  const variant = p.variant ?? 'edition'
  const columns = p.items.filter((i) => i.type === 'columna')
  const radar = p.items.filter((i) => i.type === 'radar')
  const semillero = p.items.filter((i) => i.type === 'semillero')
  const web = webUrl(p.number)
  const shareText = encodeURIComponent(`Boletín de Nebbuler #${p.number}`)
  const shareUrl = encodeURIComponent(withUtm(web, p.number))
  const intro = p.intro.trim()

  const header = `<tr><td bgcolor="#FFFFFF" style="background:#FFFFFF;border-radius:10px 10px 0 0;padding:20px 32px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td><a href="${esc(withUtm(BASE_URL, p.number, variant))}" target="_blank"><img src="${BASE_URL}/nebbuler-logo.png" width="150" alt="Nebbuler" style="display:block;width:150px;height:auto;border:0;"></a></td>
<td align="right" style="font-family:${FONT};font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#555555;">${variant === 'welcome' ? 'Bienvenida' : `Edición ${p.number}`}</td>
</tr></table></td></tr>
<tr><td style="background:${ACCENT};height:4px;font-size:0;line-height:0;">&nbsp;</td></tr>`

  const introBlock = intro
    ? `<tr><td style="padding:28px 32px 4px;">${intro
        .split(/\n\s*\n/)
        .map((para) => `<p style="margin:0 0 14px;font-family:${FONT};font-size:16px;line-height:1.65;color:${TEXT};">${esc(para.trim()).replace(/\n/g, '<br>')}</p>`)
        .join('')}</td></tr>`
    : ''

  const sections: string[] = []
  if (columns.length) sections.push(sectionTitle('Columnas', 'Lo último que publicamos') + columns.map((c) => columnCard(c, p.number, variant)).join(''))
  if (radar.length) {
    sections.push(
      sectionTitle('Radar', 'Rondas y movimientos de LATAM') +
        radar.map((r) => startupRow(r, p.number, variant)).join('') +
        sectionFooter(withUtm(`${BASE_URL}/radar`, p.number, variant), 'Ver todo el Radar')
    )
  }
  if (semillero.length) {
    sections.push(
      sectionTitle('Nuevas en el Semillero', 'Proyectos que recién empiezan') +
        semillero.map((s) => startupRow(s, p.number, variant)).join('') +
        sectionFooter(withUtm(`${BASE_URL}/radar/semillero`, p.number, variant), 'Ver todo el Semillero')
    )
  }

  const sponsorLink = p.sponsor ? esc(p.sponsor.url ? withUtm(p.sponsor.url, p.number, variant) : BASE_URL) : ''
  const sponsor = p.sponsor && p.sponsor.name.trim()
    ? `<tr><td style="padding:4px 32px 24px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px dashed ${BORDER};border-radius:8px;"><tr>
${p.sponsor.logoUrl ? `<td width="56" valign="top" style="padding:16px 0 16px 20px;"><a href="${sponsorLink}" target="_blank"><img src="${esc(p.sponsor.logoUrl)}" width="40" height="40" alt="${esc(p.sponsor.name)}" style="display:block;width:40px;height:40px;border-radius:50%;border:0;object-fit:cover;"></a></td>` : ''}
<td style="padding:16px 20px 16px ${p.sponsor.logoUrl ? '12px' : '20px'};">
<p style="margin:0 0 6px;font-family:${FONT};font-size:10px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${MUTED};">Presentado por</p>
<a href="${sponsorLink}" target="_blank" style="font-family:${FONT};font-size:16px;font-weight:bold;color:${TEXT};text-decoration:none;">${esc(p.sponsor.name)}</a>
${p.sponsor.text ? `<p style="margin:6px 0 0;font-family:${FONT};font-size:13px;line-height:1.55;color:${MUTED};">${esc(p.sponsor.text)}</p>` : ''}
<a href="${sponsorLink}" target="_blank" style="display:inline-block;margin-top:8px;font-family:${FONT};font-size:12px;font-weight:bold;color:${ACCENT};text-decoration:none;">Conocer más →</a>
</td></tr></table></td></tr>`
    : ''

  const shareLink = (href: string, label: string) =>
    `<a href="${href}" target="_blank" style="display:inline-block;margin:0 4px 6px 0;padding:8px 14px;border:1px solid ${BORDER};border-radius:6px;font-family:${FONT};font-size:12px;font-weight:bold;color:${TEXT};text-decoration:none;">${label}</a>`

  const closing = `<tr><td style="padding:32px 32px 8px;border-top:1px solid ${BORDER};">
${variant === 'edition' ? `<p style="margin:0 0 14px;font-family:${FONT};font-size:13px;line-height:1.6;color:${MUTED};">¿No se ve bien? <a href="${esc(withUtm(web, p.number))}" target="_blank" style="color:${ACCENT};">Léelo en la web</a>.</p>
<p style="margin:0 0 6px;font-family:${FONT};font-size:12px;color:${MUTED};">Compártelo:</p>
${shareLink(`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`, 'LinkedIn')}${shareLink(`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`, 'X')}${shareLink(`https://wa.me/?text=${shareText}%20${shareUrl}`, 'WhatsApp')}` : ''}
</td></tr>
<tr><td style="padding:16px 32px 32px;font-family:${FONT};font-size:12px;line-height:1.7;color:#7A7A7A;">
Nebbuler · Startups, tecnología y negocios de LATAM<br>
Recibes este correo porque te suscribiste en nebbuler.com.<br>
<a href="${esc(p.unsubscribeUrl)}" target="_blank" style="color:#7A7A7A;text-decoration:underline;">Cancelar suscripción</a>
</td></tr>`

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="dark light">
<meta name="supported-color-schemes" content="dark light">
<title>${esc(p.subject)}</title>
</head>
<body style="margin:0;padding:0;background:${BG};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${BG};font-size:1px;line-height:1px;">${esc(p.preheader)}${'&nbsp;&zwnj;'.repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${BG}" style="background:${BG};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:${BG};">
${header}
${introBlock}
${sponsor}
${sections.join('\n')}
${closing}
</table>
</td></tr></table>
</body>
</html>`

  const lines: string[] = [`NEBBULER · ${variant === 'welcome' ? 'Bienvenida' : `Edición ${p.number}`}`, '']
  if (intro) lines.push(intro, '')
  const block = (title: string, items: NewsletterItem[]) => {
    if (!items.length) return
    lines.push(title.toUpperCase(), '')
    for (const it of items) {
      const meta = [[it.flag, it.country].filter(Boolean).join(' '), it.type === 'radar' ? it.amount : null, it.stage, it.sector].filter(Boolean).join(' · ')
      lines.push(it.title)
      if (meta && it.type !== 'columna') lines.push(meta)
      if (it.blurb) lines.push(it.blurb)
      lines.push(withUtm(it.url, p.number, variant), '')
    }
  }
  if (p.sponsor && p.sponsor.name.trim()) {
    lines.push(`PRESENTADO POR ${p.sponsor.name}`, p.sponsor.text, p.sponsor.url ? withUtm(p.sponsor.url, p.number, variant) : '', '')
  }
  block('Columnas', columns)
  block('Radar', radar)
  block('Nuevas en el Semillero', semillero)
  if (variant === 'edition') lines.push(`Léelo en la web: ${withUtm(web, p.number)}`, '')
  lines.push('--', 'Nebbuler · Startups, tecnología y negocios de LATAM', `Cancelar suscripción: ${p.unsubscribeUrl}`)

  return { html, text: lines.join('\n') }
}
