// Fuente única de la identidad pública del fundador. Todo lo que muestra o
// declara a Sebastián (firma de columnas, página de autor, /sobre, /prensa,
// JSON-LD, llms.txt) lee de acá, para que Google vea siempre el mismo nombre,
// la misma URL y el mismo @id, y conecte la persona con Nebbuler.

export type FounderData = {
  name: string
  slug: string
  role: string
  location: string
  shortBio: string
  bio: string
  photo: string | null
  email: string | null
  links: { label: string; url: string }[]
}

export const FOUNDER: FounderData = {
  name: 'Sebastián Monsálvez',
  slug: 'sebastian-monsalvez',
  role: 'Fundador y editor de Nebbuler',
  location: 'Concepción, Chile',
  shortBio:
    'Fundador y editor de Nebbuler. Desde Concepción, Chile, sigue de cerca y cuenta las historias de las startups en etapa temprana de América Latina.',
  bio:
    'Sebastián Monsálvez, chileno de la ciudad de Concepción, es fundador y editor de Nebbuler, medio digital sobre startups y venture capital de América Latina. Desde allí escribe las columnas del medio y lee personalmente cada postulación a Nebbuler Fundadores, el programa para startups de la región que están dando sus primeros pasos.',
  // Ruta en /public. null = todavía no hay foto; se muestran las iniciales.
  photo: null,
  // Correo al que llegan las respuestas (replyTo) y el botón "Escríbeme".
  // null = todavía no hay un buzón que el fundador lea: no se invita a responder.
  email: null,
  // Perfiles propios (LinkedIn, X…). Agregar las URLs reales cuando estén:
  // alimentan los botones de la página de autor y el `sameAs` del JSON-LD,
  // que es lo que le dice a Google que esos perfiles son la misma persona.
  links: [],
}

export const FOUNDER_URL = `https://nebbuler.com/autor/${FOUNDER.slug}`
export const FOUNDER_PATH = `/autor/${FOUNDER.slug}`
export const FOUNDER_ID = `${FOUNDER_URL}#person`
export const ORG_ID = 'https://nebbuler.com/#organization'

export const FOUNDER_INITIALS = FOUNDER.name
  .split(' ')
  .map((w) => w[0])
  .join('')

/** Nodo Person completo. Usar en la página de autor; en el resto, referenciar con founderRef(). */
export function founderPersonSchema(f: FounderData = FOUNDER) {
  return {
    '@type': 'Person',
    '@id': FOUNDER_ID,
    name: f.name,
    url: FOUNDER_URL,
    jobTitle: 'Fundador y editor',
    description: f.bio,
    homeLocation: {
      '@type': 'Place',
      address: { '@type': 'PostalAddress', addressLocality: 'Concepción', addressCountry: 'CL' },
    },
    ...(f.photo ? { image: `https://nebbuler.com${f.photo}` } : {}),
    worksFor: { '@type': 'Organization', '@id': ORG_ID, name: 'Nebbuler', url: 'https://nebbuler.com' },
    knowsAbout: [
      'Startups de América Latina',
      'Venture capital LATAM',
      'Startups early-stage',
      'Medios digitales',
    ],
    ...(f.links.length ? { sameAs: f.links.map((l) => l.url) } : {}),
  }
}

/** Referencia corta al mismo nodo (Google la une por @id). */
export function founderRef() {
  return { '@type': 'Person', '@id': FOUNDER_ID, name: FOUNDER.name, url: FOUNDER_URL }
}
