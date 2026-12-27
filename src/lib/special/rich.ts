// Limpieza del texto de los bloques. Se aplica al mostrarlo, venga de donde venga.
import sanitizeHtml from 'sanitize-html'

export const rich = (html: string) =>
  sanitizeHtml(html, {
    allowedTags: ['p', 'h2', 'h3', 'strong', 'em', 'a', 'br', 'ul', 'ol', 'li'],
    allowedAttributes: { a: ['href', 'rel', 'target'] },
    allowedSchemes: ['https', 'mailto'],
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href ?? ''
        const out: sanitizeHtml.Attributes = href.startsWith('#') ? { href } : { href, rel: 'noopener noreferrer', target: '_blank' }
        return { tagName, attribs: out }
      },
    },
  })
