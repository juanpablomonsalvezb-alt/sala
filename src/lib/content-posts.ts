export interface ContentTemplate {
  text: string
  imageTone: 'professional' | 'viral'
}

// Templates — viral, con datos reales, hooks que paran el scroll
const TEMPLATES: ContentTemplate[] = [

  // === EL VACÍO DE COBERTURA ===
  {
    text: `Una startup en Bogotá levanta una ronda de US$3M.

Bloomberg no se entera. TechCrunch no se entera. Casi ningún medio en español lo cubre bien.

Eso pasa todas las semanas en América Latina.

Nebbuler existe para seguir esas rondas de cerca, en español, con contexto regional.

nebbuler.com/radar`,
    imageTone: 'viral',
  },
  {
    text: `El venture capital de América Latina mueve miles de millones de dólares al año.

Y la cobertura en español sigue siendo escasa, traducida del inglés o centrada en Silicon Valley.

Nebbuler sigue las rondas, los fundadores y el ecosistema emprendedor de la región de cerca.

nebbuler.com/columnas`,
    imageTone: 'professional',
  },
  {
    text: `Hay más de 48 países y territorios en América Latina construyendo startups todos los días.

La mayoría de esas historias nunca llegan a un medio.

El Radar de Nebbuler sigue una selección editorial de esas rondas — por país, por sector.

nebbuler.com/radar`,
    imageTone: 'viral',
  },

  // === NEBBULER FUNDADORES ===
  {
    text: `Entre tener una idea y levantar tu primera ronda hay un vacío enorme: nadie afuera de tu círculo te conoce.

Nebbuler Fundadores es un programa de postulación para startups en etapa temprana en LATAM — desde una idea hasta los primeros clientes.

Semillero, columnas, boletín. Visibilidad real antes de la primera ronda.

nebbuler.com/fundadores`,
    imageTone: 'professional',
  },
  {
    text: `¿Estás construyendo una startup en América Latina?

Nebbuler Fundadores revisa cada postulación con calma. Si encaja, tu proyecto puede aparecer en el Semillero, en una columna o en el boletín — frente a fundadores, VCs y operadores de la región.

Postular es gratis. nebbuler.com/fundadores/postular`,
    imageTone: 'viral',
  },
  {
    text: `La mayoría de las startups LATAM en etapa temprana no tienen ningún tipo de visibilidad hasta su primera ronda.

Nebbuler Fundadores existe para cambiar eso: un primer escaparate antes de levantar capital.

nebbuler.com/fundadores`,
    imageTone: 'professional',
  },

  // === COLUMNAS Y ANÁLISIS ===
  {
    text: `No es un agregador de noticias. Son columnas de opinión escritas por gente que entiende el ecosistema de startups LATAM por dentro.

Rondas, movimientos, lanzamientos, lo que está transformando la región — con criterio, no solo con el dato.

nebbuler.com/columnas`,
    imageTone: 'professional',
  },
  {
    text: `¿Qué separa a una ronda que se nota de una que pasa desapercibida en LATAM?

A veces no es el monto. Es si alguien se tomó el tiempo de explicar por qué importa.

Eso es lo que hacemos en las columnas de Nebbuler.

nebbuler.com/columnas`,
    imageTone: 'viral',
  },

  // === RADAR / DATOS ===
  {
    text: `El Radar de Nebbuler no agrega automáticamente cada ronda que se anuncia.

Es una selección editorial — startups y rondas de América Latina, filtrables por país y sector.

Curaduría, no volumen.

nebbuler.com/radar`,
    imageTone: 'professional',
  },
  {
    text: `Antes de su primera ronda, la mayoría de las startups LATAM son invisibles para cualquiera fuera de su círculo inmediato.

El Semillero de Nebbuler las muestra antes de ese momento.

nebbuler.com/radar/semillero`,
    imageTone: 'viral',
  },

  // === SUSCRIPCIÓN / BOLETÍN ===
  {
    text: `Rondas, research y fundadores que deberías conocer — en tu correo, una vez por semana.

Sin spam. Gratis. Baja cuando quieras.

nebbuler.com`,
    imageTone: 'professional',
  },
  {
    text: `El 90% de las noticias de startups que llegan a LATAM están traducidas del inglés, con cero contexto regional.

El boletín de Nebbuler es al revés: nace en español, sobre lo que pasa aquí.

nebbuler.com`,
    imageTone: 'viral',
  },

  // === MUNDIAL 2026 — CALENDARIO ===
  {
    text: `Faltan días para el Mundial.

Hice algo que me habría gustado encontrar: un calendario con los 72 partidos de la fase de grupos que se agrega a tu Google Calendar o Apple Calendar con un solo clic.

Se ajusta automáticamente a tu zona horaria. Si estás en Santiago, ves horario de Santiago. Si estás en Ciudad de México, ves horario de CDMX.

Un archivo. Un botón. Cero apps que instalar.

También puedes filtrar por selección — solo ver los partidos de Argentina, Brasil, México o la que quieras.

Si conoces a alguien que va a seguir el Mundial, pásale el link. Le va a servir.

fifa2026.nebbuler.com/calendario`,
    imageTone: 'viral',
  },
  {
    text: `72 partidos. 12 grupos. 48 selecciones.

¿Vas a buscar los horarios del Mundial uno por uno? ¿En serio?

Un solo clic y todos los partidos de la fase de grupos quedan en tu calendario personal. Google Calendar, Apple Calendar, Outlook.

Se ajusta solo a tu zona horaria. No tienes que calcular nada.

Gratis. Sin app. Sin registro.

fifa2026.nebbuler.com/calendario`,
    imageTone: 'viral',
  },
  {
    text: `Pregunta seria:

¿Ya sabes a qué hora juega tu selección en el Mundial?

Porque dependiendo de tu ciudad, el mismo partido puede ser a las 10 AM o a las 2 PM.

Hicimos un calendario que detecta tu zona horaria automáticamente y te muestra todos los partidos en TU hora local. Un clic para agregarlo a Google Calendar o Apple Calendar.

Pásalo a quien necesite organizarse para junio.

fifa2026.nebbuler.com/calendario`,
    imageTone: 'viral',
  },
  {
    text: `El Mundial empieza el 11 de junio.

14 ciudades. 3 países sede. 72 partidos solo en fase de grupos. Y cada uno tiene un horario diferente según dónde vivas.

Hicimos lo más simple posible: un calendario que descargas en un clic. Se sincroniza con Google Calendar, Apple Calendar u Outlook. Los horarios se ajustan automáticos a tu zona horaria.

Filtra por selección si solo quieres ver los de Argentina, México, Brasil o la que sea.

fifa2026.nebbuler.com/calendario`,
    imageTone: 'viral',
  },
  {
    text: `La herramienta que todo hincha necesita antes del 11 de junio:

Los 72 partidos de la fase de grupos del Mundial 2026 → directo a tu calendario personal.

Un botón. Tu zona horaria. Sin buscar horarios en 15 sitios distintos.

Google Calendar. Apple Calendar. Outlook.

Compártelo con tu grupo de WhatsApp. Te lo van a agradecer.

fifa2026.nebbuler.com/calendario`,
    imageTone: 'viral',
  },
  {
    text: `No es una app. No necesitas registrarte. No cuesta nada.

Es un calendario con todos los partidos del Mundial 2026 que se agrega a tu teléfono con un clic.

Los horarios se ajustan solos a tu zona horaria. Puedes filtrar por selección.

Lo hicimos como parte de Nebbuler, el medio que estamos construyendo sobre startups de LATAM.

El Mundial era la excusa perfecta para hacer algo útil.

fifa2026.nebbuler.com/calendario`,
    imageTone: 'viral',
  },
]

const MUNDIAL_START = new Date('2026-06-11T00:00:00Z')
const MUNDIAL_END = new Date('2026-07-01T00:00:00Z')

export function getTodayTemplate(): ContentTemplate {
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 0)
  const diff = now.getTime() - start.getTime()
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (now >= new Date('2026-05-20T00:00:00Z') && now < MUNDIAL_END) {
    const mundialTemplates = TEMPLATES.filter(t => t.text.includes('fifa2026.nebbuler.com'))
    if (mundialTemplates.length > 0 && dayOfYear % 2 === 0) {
      return mundialTemplates[dayOfYear % mundialTemplates.length]
    }
  }

  const index = dayOfYear % TEMPLATES.length
  return TEMPLATES[index]
}

export { TEMPLATES }
