export type GlossaryCategory =
  | 'Financiamiento'
  | 'Inversionistas'
  | 'Métricas'
  | 'Producto y crecimiento'
  | 'Legal y estructura'
  | 'Salida y valoración'
  | 'Ecosistema LATAM'
  | 'Jerga y cultura'

export interface GlossaryTerm {
  term: string
  def: string
  category: GlossaryCategory
  /** Nombre en inglés o sigla, si aplica. */
  alt?: string
  /** Otros términos del glosario relacionados. */
  related?: string[]
  /** Explicación larga (párrafos separados por línea en blanco; **negrita** para encabezados). */
  explanation?: string
  /** Fórmula, si aplica. */
  formula?: string
  /** Ejemplo latinoamericano con cifras ilustrativas. */
  example?: string
  /** 'borrador' no se muestra en el sitio. Por defecto: 'publicado'. */
  status?: 'borrador' | 'publicado'
}

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  'Financiamiento',
  'Inversionistas',
  'Métricas',
  'Producto y crecimiento',
  'Legal y estructura',
  'Salida y valoración',
  'Ecosistema LATAM',
  'Jerga y cultura',
]

export const GLOSSARY: GlossaryTerm[] = [
  // ── Financiamiento ──
  { term: 'Bootstrapping', category: 'Financiamiento', def: 'Construir una empresa con recursos propios y los ingresos que genera, sin levantar capital externo.', related: ['Ronda de inversión'] },
  { term: 'Ronda de inversión', category: 'Financiamiento', alt: 'Funding round', def: 'Evento en que una startup recibe capital de inversionistas a cambio de participación (o deuda convertible). Se nombran por etapa: Pre-seed, Seed, Serie A, B, C…', related: ['Pre-seed', 'Seed', 'Serie A'] },
  { term: 'Pre-seed', category: 'Financiamiento', def: 'Primera ronda formal, normalmente de decenas a pocos cientos de miles de dólares, para validar la idea y construir un primer producto.', related: ['Seed', 'MVP'] },
  { term: 'Seed', category: 'Financiamiento', alt: 'Capital semilla', def: 'Ronda temprana para lograr producto-mercado y los primeros ingresos. Suele ir de cientos de miles a pocos millones de dólares.', related: ['Pre-seed', 'Serie A', 'Product-market fit'] },
  { term: 'Serie A', category: 'Financiamiento', def: 'Primera gran ronda institucional, cuando ya hay tracción demostrable y el objetivo es escalar un modelo que funciona.', related: ['Seed', 'Serie B'] },
  { term: 'Serie B', category: 'Financiamiento', def: 'Ronda de expansión: replicar el modelo en nuevos mercados, equipos o productos con una base de ingresos consolidada.', related: ['Serie A', 'Serie C'] },
  { term: 'Serie C y posteriores', category: 'Financiamiento', def: 'Rondas de crecimiento tardío, a menudo con fondos de growth o inversionistas institucionales, orientadas a dominar el mercado o prepararse para una salida.', related: ['Growth equity', 'IPO'] },
  { term: 'Ronda puente', category: 'Financiamiento', alt: 'Bridge round', def: 'Financiamiento intermedio para extender el runway hasta la siguiente ronda. Puede leerse como una señal de debilidad si no se explica bien.', related: ['Runway'] },
  { term: 'Extensión de ronda', category: 'Financiamiento', alt: 'Extension', def: 'Capital adicional que se suma a una ronda ya cerrada, normalmente bajo los mismos términos.' },
  { term: 'Ronda abajo', category: 'Financiamiento', alt: 'Down round', def: 'Ronda en que la valoración es menor que la de la ronda anterior. Suele diluir más a fundadores e inversionistas previos.', related: ['Valoración', 'Dilución'] },
  { term: 'Ronda plana', category: 'Financiamiento', alt: 'Flat round', def: 'Ronda cuya valoración es igual a la anterior.' },
  { term: 'SAFE', category: 'Financiamiento', alt: 'Simple Agreement for Future Equity', def: 'Instrumento creado por Y Combinator: el inversionista entrega capital hoy y recibe acciones en la siguiente ronda, con un descuento o tope de valoración. No es deuda ni acciones inmediatas.', related: ['Nota convertible', 'Valuation cap'] },
  { term: 'Nota convertible', category: 'Financiamiento', alt: 'Convertible note', def: 'Préstamo que se convierte en acciones en una ronda futura, normalmente con descuento y tasa de interés. Evita fijar la valoración demasiado pronto.', related: ['SAFE', 'Discount rate'] },
  { term: 'Valuation cap', category: 'Financiamiento', alt: 'Tope de valoración', def: 'Valoración máxima a la que se convierte un SAFE o nota convertible. Protege al inversionista temprano si la startup crece mucho antes de la ronda.', related: ['SAFE', 'Nota convertible'] },
  { term: 'Discount rate', category: 'Financiamiento', alt: 'Descuento', def: 'Porcentaje de descuento (típicamente 10–25 %) que recibe quien invirtió con SAFE o nota convertible sobre el precio de la siguiente ronda.' },
  { term: 'Term sheet', category: 'Financiamiento', alt: 'Hoja de términos', def: 'Documento, en general no vinculante, que resume las condiciones principales de una inversión: monto, valoración, derechos y gobierno. Precede a los contratos definitivos.', related: ['Due diligence', 'Cláusula de liquidación'] },
  { term: 'Due diligence', category: 'Financiamiento', alt: 'Debida diligencia', def: 'Revisión legal, financiera y técnica que hace un inversionista antes de cerrar una operación.', related: ['Term sheet', 'Data room'] },
  { term: 'Data room', category: 'Financiamiento', def: 'Repositorio (generalmente digital) con documentos de la empresa que se comparte con inversionistas durante la due diligence.' },
  { term: 'Pitch deck', category: 'Financiamiento', def: 'Presentación breve (10–15 láminas) que resume problema, solución, mercado, tracción, equipo y monto buscado.', related: ['Demo Day'] },
  { term: 'Cap table', category: 'Financiamiento', alt: 'Tabla de capitalización', def: 'Tabla que muestra quién posee qué porcentaje de la empresa: fundadores, inversionistas, empleados con opciones.', related: ['Dilución', 'ESOP'] },
  { term: 'Dilución', category: 'Financiamiento', alt: 'Dilution', def: 'Reducción del porcentaje de propiedad de los accionistas existentes al emitirse nuevas acciones, por ejemplo en una ronda.', related: ['Cap table', 'Anti-dilución'] },
  { term: 'Venture debt', category: 'Financiamiento', alt: 'Deuda de riesgo', def: 'Préstamo para startups con respaldo de capital de riesgo, que complementa el equity y diluye menos. Suele incluir warrants.', related: ['Runway'] },
  { term: 'Crowdfunding', category: 'Financiamiento', def: 'Financiamiento colectivo entre muchas personas, ya sea como donación, recompensa, deuda o participación (equity crowdfunding).' },
  { term: 'Fondos no dilutivos', category: 'Financiamiento', alt: 'Grants / subsidios', def: 'Capital que no exige entregar participación: subsidios, fondos concursables y créditos fiscales, como los de CORFO en Chile.', related: ['CORFO'] },
  { term: 'Runway', category: 'Financiamiento', def: 'Meses que puede operar una empresa con el efectivo disponible al ritmo actual de gasto.', related: ['Burn rate', 'Ronda puente'] },
  { term: 'Burn rate', category: 'Financiamiento', def: 'Velocidad a la que una empresa consume su caja, normalmente medida por mes. Bruto: gastos totales; neto: gastos menos ingresos.', related: ['Runway'] },
  { term: 'Use of funds', category: 'Financiamiento', alt: 'Uso de fondos', def: 'Desglose de en qué se gastará el capital levantado: producto, equipo, marketing, expansión.' },
  { term: 'Lead investor', category: 'Financiamiento', alt: 'Inversionista líder', def: 'Quien encabeza una ronda: aporta la mayor parte, negocia los términos y suele ocupar un asiento en el directorio.', related: ['Co-inversionista'] },
  { term: 'Co-inversionista', category: 'Financiamiento', alt: 'Follow-on / syndicate', def: 'Inversionista que participa en una ronda liderada por otro, aceptando los términos que ya negoció el líder.' },
  { term: 'Pro rata', category: 'Financiamiento', def: 'Derecho de un inversionista a participar en rondas futuras para mantener su porcentaje de propiedad.', related: ['Dilución'] },
  { term: 'Cláusula de liquidación', category: 'Financiamiento', alt: 'Liquidation preference', def: 'Define quién cobra primero y cuánto, si la empresa se vende o liquida. Un 1x no participativo es el estándar más favorable para los fundadores.', related: ['Term sheet'] },
  { term: 'Anti-dilución', category: 'Financiamiento', alt: 'Anti-dilution', def: 'Protección que ajusta el precio de conversión de un inversionista si la empresa levanta después a una valoración menor.', related: ['Ronda abajo', 'Dilución'] },

  // ── Inversionistas ──
  { term: 'Venture capital (VC)', category: 'Inversionistas', alt: 'Capital de riesgo', def: 'Inversión en empresas jóvenes con alto potencial de crecimiento y alto riesgo, a cambio de participación. La mayoría de las apuestas fallan; unas pocas devuelven el fondo entero.', related: ['Fondo de VC', 'Power law'] },
  { term: 'Fondo de VC', category: 'Inversionistas', def: 'Vehículo que reúne capital de inversionistas institucionales para invertir en startups durante unos 10 años.', related: ['LP', 'GP'] },
  { term: 'LP', category: 'Inversionistas', alt: 'Limited Partner', def: 'Quien aporta capital a un fondo sin gestionarlo: family offices, fondos de pensiones, corporaciones.', related: ['GP'] },
  { term: 'GP', category: 'Inversionistas', alt: 'General Partner', def: 'Quien gestiona el fondo y decide en qué invertir. Cobra comisión de gestión y una parte de las ganancias.', related: ['LP', 'Carried interest'] },
  { term: 'Carried interest', category: 'Inversionistas', alt: 'Carry', def: 'Porcentaje de las ganancias del fondo (típicamente 20 %) que reciben los GP si superan un retorno mínimo.' },
  { term: 'Business angel', category: 'Inversionistas', alt: 'Ángel inversionista', def: 'Persona que invierte capital propio en startups tempranas, a menudo aportando experiencia y contactos.', related: ['Red de ángeles'] },
  { term: 'Red de ángeles', category: 'Inversionistas', alt: 'Angel network', def: 'Grupo organizado de ángeles que evalúan e invierten juntos en startups.' },
  { term: 'Family office', category: 'Inversionistas', def: 'Oficina que administra el patrimonio de una familia adinerada; cada vez más invierte directamente en startups.' },
  { term: 'Corporate venture capital (CVC)', category: 'Inversionistas', def: 'Brazo de inversión de una gran empresa que invierte en startups con fines financieros y estratégicos.' },
  { term: 'Fondo de growth', category: 'Inversionistas', alt: 'Growth equity', def: 'Inversionistas que entran en etapas posteriores, con empresas ya rentables o con ingresos grandes, para financiar expansión.' },
  { term: 'Private equity (PE)', category: 'Inversionistas', def: 'Inversión en empresas maduras, a menudo comprando el control, para mejorarlas y venderlas años después.' },
  { term: 'Tier 1', category: 'Inversionistas', def: 'Fondos de mayor prestigio y desempeño del ecosistema. Que uno lidere una ronda funciona como señal de calidad para el resto del mercado.' },
  { term: 'Smart money', category: 'Inversionistas', def: 'Capital que aporta más que dinero: experiencia, red de contactos, credibilidad y acceso a clientes o futuras rondas.' },
  { term: 'Dumb money', category: 'Inversionistas', def: 'Capital que solo aporta dinero, sin valor agregado, o que invierte sin entender el negocio. Término despectivo.' },
  { term: 'Deal flow', category: 'Inversionistas', def: 'Flujo de oportunidades de inversión que un fondo o ángel recibe y evalúa.' },
  { term: 'Tesis de inversión', category: 'Inversionistas', alt: 'Investment thesis', def: 'Criterios que guían a un fondo: etapa, sector, geografía, tamaño de cheque y tipo de fundador.' },
  { term: 'Tamaño de cheque', category: 'Inversionistas', alt: 'Check size', def: 'Monto que un inversionista suele aportar en una ronda.' },
  { term: 'Power law', category: 'Inversionistas', alt: 'Ley de potencia', def: 'En VC, pocos aciertos generan casi todo el retorno del fondo. Por eso los fondos buscan empresas capaces de multiplicar por 100 su valor.' },
  { term: 'Aceleradora', category: 'Inversionistas', alt: 'Accelerator', def: 'Programa intensivo de pocos meses que ofrece mentoría, red y a veces capital a cambio de un porcentaje. Ejemplos: Y Combinator, Startup Chile, 500 Global.', related: ['Incubadora', 'Demo Day'] },
  { term: 'Incubadora', category: 'Inversionistas', def: 'Programa que acompaña a emprendimientos en fases muy tempranas con espacio, mentoría y recursos, sin plazos tan rígidos como una aceleradora.', related: ['Aceleradora'] },
  { term: 'Startup studio', category: 'Inversionistas', alt: 'Venture builder', def: 'Organización que crea startups desde cero, aportando equipo, capital y recursos a cambio de una participación importante.' },
  { term: 'Demo Day', category: 'Inversionistas', def: 'Evento al final de una aceleradora donde las startups presentan su pitch a inversionistas.', related: ['Pitch deck'] },

  // ── Métricas ──
  { term: 'MRR', category: 'Métricas', alt: 'Monthly Recurring Revenue', def: 'Ingreso recurrente mensual: lo que la empresa espera facturar cada mes por suscripciones.', related: ['ARR', 'Churn'] },
  { term: 'ARR', category: 'Métricas', alt: 'Annual Recurring Revenue', def: 'Ingreso recurrente anual, normalmente MRR × 12. Métrica de referencia en SaaS.', related: ['MRR'] },
  { term: 'GMV', category: 'Métricas', alt: 'Gross Merchandise Value', def: 'Valor bruto de todas las ventas procesadas en un marketplace o plataforma, antes de comisiones y devoluciones. No es lo mismo que los ingresos de la empresa.', related: ['Take rate'] },
  { term: 'Take rate', category: 'Métricas', def: 'Porcentaje del volumen transaccionado que la plataforma retiene como ingreso.', related: ['GMV'] },
  { term: 'TPV', category: 'Métricas', alt: 'Total Payment Volume', def: 'Volumen total de pagos procesados por una fintech o pasarela de pagos.' },
  { term: 'Churn', category: 'Métricas', alt: 'Tasa de cancelación', def: 'Porcentaje de clientes (o ingresos) que se pierden en un período.', related: ['Retención', 'MRR'] },
  { term: 'Retención', category: 'Métricas', alt: 'Retention', def: 'Proporción de usuarios o clientes que siguen activos después de cierto tiempo. Es la base de casi cualquier negocio sostenible.', related: ['Churn', 'Cohorte'] },
  { term: 'Net Revenue Retention (NRR)', category: 'Métricas', def: 'Ingreso que conservan los clientes existentes tras sumar upgrades y restar cancelaciones. Sobre 100 % significa que la base crece sola.', related: ['Churn'] },
  { term: 'CAC', category: 'Métricas', alt: 'Customer Acquisition Cost', def: 'Costo promedio de conseguir un cliente nuevo: marketing y ventas divididos por clientes ganados.', related: ['LTV', 'Payback'] },
  { term: 'LTV', category: 'Métricas', alt: 'Lifetime Value', def: 'Ingreso (o margen) total que se espera obtener de un cliente durante toda la relación. Una regla común: LTV/CAC mayor a 3.', related: ['CAC'] },
  { term: 'Payback period', category: 'Métricas', def: 'Meses que tarda la empresa en recuperar el CAC de un cliente.', related: ['CAC'] },
  { term: 'ARPU', category: 'Métricas', alt: 'Average Revenue Per User', def: 'Ingreso promedio por usuario en un período.' },
  { term: 'Margen bruto', category: 'Métricas', alt: 'Gross margin', def: 'Ingresos menos el costo directo de entregar el producto, como porcentaje de los ingresos.' },
  { term: 'Unit economics', category: 'Métricas', def: 'Rentabilidad de una unidad de negocio (un cliente, un pedido, un viaje). Si cada unidad pierde dinero, crecer solo agranda la pérdida.', related: ['CAC', 'LTV'] },
  { term: 'Break-even', category: 'Métricas', alt: 'Punto de equilibrio', def: 'Momento en que los ingresos igualan a los costos.' },
  { term: 'Regla del 40', category: 'Métricas', alt: 'Rule of 40', def: 'En SaaS, la suma de la tasa de crecimiento y el margen de ganancia debería superar 40 % para considerarse saludable.' },
  { term: 'Magic number', category: 'Métricas', def: 'Mide la eficiencia de ventas y marketing en SaaS: ingreso nuevo del trimestre sobre el gasto comercial del trimestre anterior.' },
  { term: 'Cohorte', category: 'Métricas', alt: 'Cohort', def: 'Grupo de usuarios que comparten una característica, normalmente la fecha de ingreso, y cuyo comportamiento se compara en el tiempo.' },
  { term: 'DAU / MAU', category: 'Métricas', def: 'Usuarios activos diarios y mensuales. Su cociente indica qué tan seguido vuelven los usuarios.' },
  { term: 'NPS', category: 'Métricas', alt: 'Net Promoter Score', def: 'Indicador de satisfacción basado en la pregunta "¿recomendarías este producto?", en una escala de 0 a 10.' },
  { term: 'Tracción', category: 'Métricas', alt: 'Traction', def: 'Evidencia de que el mercado responde: crecimiento de usuarios, ingresos o contratos.' },
  { term: 'North Star Metric', category: 'Métricas', def: 'La métrica única que mejor captura el valor que el producto entrega a sus usuarios y guía al equipo.' },
  { term: 'KPI', category: 'Métricas', alt: 'Indicador clave de desempeño', def: 'Métrica que mide el avance hacia un objetivo del negocio.' },
  { term: 'OKR', category: 'Métricas', alt: 'Objectives and Key Results', def: 'Método de gestión que define objetivos ambiciosos y resultados medibles para evaluarlos.' },

  // ── Producto y crecimiento ──
  { term: 'MVP', category: 'Producto y crecimiento', alt: 'Minimum Viable Product', def: 'Versión mínima de un producto que permite probar una hipótesis con usuarios reales, con el menor esfuerzo posible.', related: ['Product-market fit'] },
  { term: 'Product-market fit (PMF)', category: 'Producto y crecimiento', def: 'Momento en que un producto satisface una demanda real de un mercado: los usuarios lo quieren, vuelven y lo recomiendan.', related: ['MVP', 'Retención'] },
  { term: 'Pivote', category: 'Producto y crecimiento', alt: 'Pivot', def: 'Cambio estratégico de rumbo (producto, cliente o modelo de negocio) tras aprender que la idea original no funciona.' },
  { term: 'Go-to-market (GTM)', category: 'Producto y crecimiento', def: 'Plan para llegar al mercado: a quién se vende, con qué mensaje, precio y canales.' },
  { term: 'B2B', category: 'Producto y crecimiento', def: 'Business to Business: vender a otras empresas.', related: ['B2C', 'B2B2C'] },
  { term: 'B2C', category: 'Producto y crecimiento', def: 'Business to Consumer: vender directamente a personas.' },
  { term: 'B2B2C', category: 'Producto y crecimiento', def: 'Modelo en que una empresa llega a consumidores a través de otra empresa, por ejemplo un banco que ofrece un servicio de una fintech.' },
  { term: 'SaaS', category: 'Producto y crecimiento', alt: 'Software as a Service', def: 'Software que se ofrece por suscripción desde la nube, en lugar de venderse como licencia única.', related: ['MRR', 'ARR'] },
  { term: 'Marketplace', category: 'Producto y crecimiento', def: 'Plataforma que conecta oferta y demanda (compradores y vendedores) y cobra una comisión.', related: ['Efecto de red', 'Take rate'] },
  { term: 'Efecto de red', category: 'Producto y crecimiento', alt: 'Network effect', def: 'El producto gana valor a medida que se suma más gente, lo que crea ventajas difíciles de copiar.' },
  { term: 'Problema del huevo y la gallina', category: 'Producto y crecimiento', alt: 'Chicken-and-egg', def: 'Dificultad de los marketplaces: sin oferta no llega demanda, y sin demanda la oferta no se interesa.' },
  { term: 'Freemium', category: 'Producto y crecimiento', def: 'Modelo con una versión gratuita que atrae usuarios y una de pago con funciones adicionales.' },
  { term: 'PLG', category: 'Producto y crecimiento', alt: 'Product-Led Growth', def: 'Estrategia en que el propio producto impulsa la adquisición y el crecimiento, a menudo con prueba gratuita y autoservicio.' },
  { term: 'Growth hacking', category: 'Producto y crecimiento', def: 'Experimentación rápida en marketing, producto y datos para encontrar vías de crecimiento eficientes.' },
  { term: 'Onboarding', category: 'Producto y crecimiento', def: 'Proceso con que un usuario nuevo aprende a usar el producto y llega a su primer momento de valor.' },
  { term: 'Conversión', category: 'Producto y crecimiento', alt: 'Conversion rate', def: 'Porcentaje de usuarios que completan una acción deseada, como registrarse o pagar.' },
  { term: 'Funnel', category: 'Producto y crecimiento', alt: 'Embudo', def: 'Recorrido por etapas, desde que alguien conoce el producto hasta que paga, con pérdida de usuarios en cada paso.' },
  { term: 'Lead', category: 'Producto y crecimiento', def: 'Posible cliente que mostró interés pero aún no compra.' },
  { term: 'Moat', category: 'Producto y crecimiento', alt: 'Foso defensivo', def: 'Ventaja competitiva duradera que protege a la empresa de la competencia: tecnología, datos, marca, regulación, red.' },
  { term: 'TAM / SAM / SOM', category: 'Producto y crecimiento', def: 'Tamaño del mercado total (TAM), del segmento al que realmente se puede llegar (SAM) y de la parte que se puede capturar a corto plazo (SOM).' },
  { term: 'Deep tech', category: 'Producto y crecimiento', def: 'Startups basadas en ciencia o ingeniería profunda: biotecnología, materiales, IA avanzada, robótica. Requieren más tiempo y capital antes de generar ingresos.' },
  { term: 'Fintech', category: 'Producto y crecimiento', def: 'Tecnología aplicada a servicios financieros: pagos, crédito, inversión, seguros. Uno de los sectores que más capital atrae en LATAM.' },
  { term: 'Agtech', category: 'Producto y crecimiento', def: 'Tecnología aplicada a la agricultura y la cadena alimentaria.' },
  { term: 'Healthtech', category: 'Producto y crecimiento', def: 'Tecnología aplicada a la salud: telemedicina, historiales clínicos, diagnóstico.' },
  { term: 'Proptech', category: 'Producto y crecimiento', def: 'Tecnología aplicada al sector inmobiliario.' },
  { term: 'Edtech', category: 'Producto y crecimiento', def: 'Tecnología aplicada a la educación.' },
  { term: 'Climatech', category: 'Producto y crecimiento', def: 'Tecnología orientada a reducir emisiones o adaptarse al cambio climático.' },
  { term: 'Open banking', category: 'Producto y crecimiento', def: 'Marco regulatorio que permite a terceros acceder, con consentimiento del cliente, a datos bancarios por medio de APIs.' },
  { term: 'API', category: 'Producto y crecimiento', def: 'Interfaz que permite a un software comunicarse con otro. Muchas startups viven de ofrecer su servicio como API.' },
  { term: 'IA generativa', category: 'Producto y crecimiento', alt: 'GenAI', def: 'Modelos capaces de producir texto, imágenes, código o audio. Impulsa una nueva ola de startups, y de ruido.' },
  { term: 'Wrapper', category: 'Producto y crecimiento', def: 'Producto construido sobre el modelo de otra empresa (por ejemplo, de IA) con poca diferenciación propia. Su riesgo: que el proveedor lance lo mismo.' },

  // ── Legal y estructura ──
  { term: 'Vesting', category: 'Legal y estructura', def: 'Calendario por el cual las acciones de fundadores o empleados se ganan gradualmente. El estándar: 4 años con 1 año de cliff.', related: ['Cliff'] },
  { term: 'Cliff', category: 'Legal y estructura', def: 'Período inicial (típicamente 1 año) antes del cual no se consolida ninguna acción. Si la persona se va antes, no se lleva nada.', related: ['Vesting'] },
  { term: 'ESOP', category: 'Legal y estructura', alt: 'Employee Stock Option Plan', def: 'Plan de opciones sobre acciones para empleados, que reserva un porcentaje de la empresa para atraer talento.', related: ['Cap table'] },
  { term: 'Pacto de accionistas', category: 'Legal y estructura', alt: 'Shareholders agreement', def: 'Contrato que regula derechos y obligaciones entre socios: venta de acciones, mayorías, salida, no competencia.' },
  { term: 'Tag along / Drag along', category: 'Legal y estructura', def: 'Tag along: derecho de minoritarios a vender junto con el mayoritario. Drag along: derecho del mayoritario a obligar a los minoritarios a vender en una compra total.' },
  { term: 'Board', category: 'Legal y estructura', alt: 'Directorio', def: 'Órgano que supervisa la gestión de la empresa. En startups suele incluir a fundadores e inversionistas.' },
  { term: 'Flip', category: 'Legal y estructura', alt: 'Flip to Delaware', def: 'Reestructuración por la que una startup latinoamericana pasa a tener una matriz en EE. UU. (típicamente Delaware) para recibir inversión de fondos extranjeros.', related: ['Delaware C-Corp'] },
  { term: 'Delaware C-Corp', category: 'Legal y estructura', def: 'Estructura societaria estadounidense preferida por los fondos de VC por su previsibilidad legal.', related: ['Flip'] },
  { term: 'SpA', category: 'Legal y estructura', alt: 'Sociedad por Acciones', def: 'Tipo de sociedad chilena flexible y muy usada por startups, con estatutos adaptables y fácil entrada de inversionistas.' },
  { term: 'SAS', category: 'Legal y estructura', alt: 'Sociedad por Acciones Simplificada', def: 'Sociedad flexible usada en Colombia, México, Perú, Argentina y otros países de la región.' },
  { term: 'Propiedad intelectual (PI)', category: 'Legal y estructura', def: 'Derechos sobre creaciones como marcas, patentes y software. Los inversionistas verifican que pertenezcan a la empresa.' },
  { term: 'NDA', category: 'Legal y estructura', alt: 'Acuerdo de confidencialidad', def: 'Contrato que obliga a no divulgar información sensible. Los fondos rara vez lo firman antes de una primera reunión.' },
  { term: 'Sandbox regulatorio', category: 'Legal y estructura', def: 'Entorno controlado donde una fintech puede probar servicios con reglas flexibles bajo supervisión del regulador.' },
  { term: 'KYC / AML', category: 'Legal y estructura', def: 'Conozca a su cliente (verificación de identidad) y antilavado de dinero: obligaciones clave para fintechs y plataformas de pagos.' },

  // ── Salida y valoración ──
  { term: 'Valoración', category: 'Salida y valoración', alt: 'Valuation', def: 'Valor estimado de la empresa. En una ronda, la valoración se negocia con los inversionistas.', related: ['Pre-money', 'Post-money'] },
  { term: 'Pre-money', category: 'Salida y valoración', def: 'Valoración de la empresa antes de recibir el capital de la ronda.', related: ['Post-money'] },
  { term: 'Post-money', category: 'Salida y valoración', def: 'Valoración después de la ronda: pre-money más el capital levantado. El inversionista compra su porcentaje sobre este valor.', related: ['Pre-money'] },
  { term: 'Unicornio', category: 'Salida y valoración', alt: 'Unicorn', def: 'Startup privada valorada en más de US$ 1.000 millones. En LATAM: Rappi, Kavak, Nubank (hoy pública) y otras.', related: ['Decacornio'] },
  { term: 'Decacornio', category: 'Salida y valoración', alt: 'Decacorn', def: 'Startup privada valorada en más de US$ 10.000 millones.' },
  { term: 'Exit', category: 'Salida y valoración', alt: 'Salida', def: 'Evento en que fundadores e inversionistas convierten su participación en dinero: adquisición o IPO.', related: ['M&A', 'IPO'] },
  { term: 'M&A', category: 'Salida y valoración', alt: 'Fusiones y adquisiciones', def: 'Compra o fusión de empresas. Es el tipo de salida más común para startups.', related: ['Acqui-hire'] },
  { term: 'Acqui-hire', category: 'Salida y valoración', def: 'Compra de una empresa principalmente para contratar a su equipo, no por su producto.' },
  { term: 'IPO', category: 'Salida y valoración', alt: 'Oferta pública inicial', def: 'Salida a bolsa: la empresa vende acciones al público por primera vez.', related: ['SPAC'] },
  { term: 'SPAC', category: 'Salida y valoración', def: 'Sociedad creada para levantar capital en bolsa y luego fusionarse con una empresa privada, que así sale a bolsa sin IPO tradicional.' },
  { term: 'Mercado secundario', category: 'Salida y valoración', alt: 'Secondary', def: 'Compra y venta de acciones ya emitidas entre inversionistas o con fundadores, sin que entre capital nuevo a la empresa.' },
  { term: 'Múltiplo', category: 'Salida y valoración', alt: 'MOIC / revenue multiple', def: 'Relación entre valor y ventas (o entre retorno y capital invertido). Se usa para comparar valoraciones.' },
  { term: 'TIR', category: 'Salida y valoración', alt: 'IRR', def: 'Tasa interna de retorno: rentabilidad anualizada de una inversión considerando el momento de cada flujo.' },
  { term: 'Zombie', category: 'Salida y valoración', alt: 'Startup zombi', def: 'Empresa que sobrevive sin crecer ni morir: genera lo justo para operar pero no interesa a nuevos inversionistas.' },
  { term: 'Shutdown', category: 'Salida y valoración', alt: 'Cierre', def: 'Cierre de operaciones de una startup. En VC, una proporción grande de las apuestas termina así.' },

  // ── Ecosistema LATAM ──
  { term: 'LATAM', category: 'Ecosistema LATAM', def: 'América Latina. Para fondos globales suele agrupar a Brasil, México, Colombia, Chile, Argentina y el resto de la región.' },
  { term: 'LAVCA', category: 'Ecosistema LATAM', def: 'Asociación para el Capital Privado en América Latina: publica los reportes de referencia sobre inversión de VC y PE en la región.' },
  { term: 'CORFO', category: 'Ecosistema LATAM', def: 'Corporación de Fomento de la Producción de Chile. Su programa Start-Up Chile y sus subsidios son de los más conocidos en la región.', related: ['Fondos no dilutivos'] },
  { term: 'Start-Up Chile', category: 'Ecosistema LATAM', def: 'Aceleradora pública chilena, creada en 2010, que atrae emprendedores de todo el mundo con capital no dilutivo.', related: ['CORFO'] },
  { term: 'Endeavor', category: 'Ecosistema LATAM', def: 'Red global que apoya a emprendedores de alto impacto con mentoría y acceso a contactos; muy activa en LATAM.' },
  { term: 'Fondo de fondos', category: 'Ecosistema LATAM', alt: 'Fund of funds', def: 'Fondo que invierte en otros fondos de VC. En LATAM, el BID Lab y programas públicos han cumplido este rol.' },
  { term: 'BID Lab', category: 'Ecosistema LATAM', def: 'Laboratorio de innovación del Banco Interamericano de Desarrollo, que invierte en fondos y startups con impacto en la región.' },
  { term: 'Crossborder', category: 'Ecosistema LATAM', def: 'Startups que operan en varios países de la región desde el inicio, o que atienden a LATAM desde otro país.' },
  { term: 'Ecosistema emprendedor', category: 'Ecosistema LATAM', def: 'Conjunto de actores que hacen posible que surjan startups en un lugar: fundadores, inversionistas, universidades, gobierno y talento.' },
  { term: 'Polo tecnológico', category: 'Ecosistema LATAM', alt: 'Hub', def: 'Ciudad donde se concentra la actividad de startups: São Paulo, Ciudad de México, Bogotá, Santiago, Buenos Aires, Medellín.' },
  { term: 'Latam-first', category: 'Ecosistema LATAM', def: 'Empresa que diseña su producto para los problemas propios de la región (informalidad, baja bancarización, fragmentación) en vez de copiar un modelo de otro mercado.' },
  { term: 'Informalidad', category: 'Ecosistema LATAM', def: 'Parte de la economía que opera fuera de los registros formales. Es un reto y a la vez una oportunidad de mercado para muchas fintech y SaaS locales.' },
  { term: 'Bancarización', category: 'Ecosistema LATAM', def: 'Nivel de acceso de la población a servicios financieros formales. Su baja penetración explica el auge de las fintechs en la región.' },

  // ── Jerga y cultura ──
  { term: 'Founder', category: 'Jerga y cultura', alt: 'Fundador', def: 'Persona que crea una empresa. "Cofundador" (co-founder) es cada uno de los socios fundadores.' },
  { term: 'Ideación', category: 'Jerga y cultura', def: 'Etapa de generación y validación de ideas, anterior al producto.' },
  { term: 'Lean startup', category: 'Jerga y cultura', def: 'Método de Eric Ries: construir, medir y aprender en ciclos cortos para reducir el desperdicio al buscar un modelo de negocio.' },
  { term: 'Hockey stick', category: 'Jerga y cultura', def: 'Curva de crecimiento que parece un palo de hockey: plana al inicio y de pronto exponencial. Es el gráfico que todos los pitch decks quieren mostrar.' },
  { term: 'Blitzscaling', category: 'Jerga y cultura', def: 'Crecer lo más rápido posible priorizando velocidad sobre eficiencia, para ganar el mercado antes que la competencia.' },
  { term: 'Hypergrowth', category: 'Jerga y cultura', alt: 'Hipercrecimiento', def: 'Crecimiento muy acelerado, por ejemplo triplicar los ingresos cada año.' },
  { term: 'Fail fast', category: 'Jerga y cultura', def: 'Filosofía de probar rápido y abandonar pronto lo que no funciona, para aprender barato.' },
  { term: 'Ramen profitable', category: 'Jerga y cultura', def: 'Cuando una startup genera lo justo para que los fundadores subsistan sin necesitar más inversión, como mínimo para comer fideos.' },
  { term: 'FOMO', category: 'Jerga y cultura', def: 'Miedo a quedarse afuera. En VC: inversionistas que entran a una ronda por temor a perder una oportunidad "caliente".' },
  { term: 'Cheque', category: 'Jerga y cultura', alt: 'Writing a check', def: 'Forma coloquial de referirse a una inversión: "firmar un cheque" es invertir.' },
  { term: 'Elevator pitch', category: 'Jerga y cultura', def: 'Explicación del negocio en 30–60 segundos, lo que dura un trayecto en ascensor.' },
  { term: 'Stealth mode', category: 'Jerga y cultura', def: 'Etapa en que una startup trabaja sin hacer pública su actividad.' },
  { term: 'Build in public', category: 'Jerga y cultura', def: 'Compartir abiertamente el avance, las cifras y los errores de una startup mientras se construye.' },
  { term: 'Burnout', category: 'Jerga y cultura', def: 'Agotamiento extremo por exceso de trabajo y estrés sostenido: riesgo frecuente en fundadores.' },
  { term: 'Warm intro', category: 'Jerga y cultura', alt: 'Presentación en caliente', def: 'Presentación a un inversionista hecha por alguien de confianza. Suele multiplicar las probabilidades de conseguir reunión, frente al correo frío.' },
  { term: 'Cold email', category: 'Jerga y cultura', def: 'Correo a alguien sin contacto previo. Funciona si es breve y específico.' },
  { term: 'Vaporware', category: 'Jerga y cultura', def: 'Producto anunciado que no existe todavía o nunca llega a existir.' },
  { term: 'Vanity metric', category: 'Jerga y cultura', alt: 'Métrica de vanidad', def: 'Cifra que luce bien pero no refleja salud del negocio, como descargas totales o seguidores.' },
  { term: 'Unicorn hunting', category: 'Jerga y cultura', def: 'Fondos o medios que buscan solo al próximo unicornio, ignorando negocios sólidos pero más pequeños.' },
  { term: 'Hype cycle', category: 'Jerga y cultura', alt: 'Ciclo de expectativas', def: 'Ciclo en que una tecnología pasa de expectativas infladas a desilusión antes de madurar. Ayuda a leer olas como cripto, metaverso o IA.' },
  // ── Borradores de la tanda 1 (valoración): no se muestran ni van al sitemap hasta que Sebastián los apruebe ──
  { term: "Enterprise value (EV)", category: "Salida y valoración", alt: "EV, enterprise value", def: "El enterprise value, o valor empresa, es lo que costaría comprar un negocio completo: se parte del valor de sus acciones, se le suma la deuda y se le resta el efectivo que tiene en caja. Mide cuánto vale la operación sin importar cómo se financió, y por eso permite comparar compañías con estructuras de capital distintas.",
    explanation: "**Qué incluye.** Se parte del valor patrimonial (lo que valen todas las acciones), se suma la deuda financiera y otros compromisos parecidos, como acciones preferentes o participaciones de socios minoritarios, y se resta el efectivo y equivalentes. La lógica es simple: quien compra la empresa asume su deuda, pero también recibe su caja.\n\n**Por qué importa.** Dos empresas con el mismo valor en bolsa pueden ser muy distintas si una debe mucho y la otra casi nada. El EV las pone en igualdad de condiciones y es la base de múltiplos como EV/EBITDA y EV/EBIT, que se usan para comparar compañías y estimar precios en compras y rondas avanzadas.\n\n**En startups.** En empresas jóvenes con poca deuda, el EV y el valor patrimonial suelen ser parecidos. Cuando una startup cierra una ronda, la valoración post-money sube por el dinero nuevo que entra, pero el EV casi no cambia, porque ese dinero queda en caja y se resta. Por eso conviene saber de cuál de los dos números se está hablando.",
    formula: "EV = valor patrimonial (equity value) + deuda financiera + otros pasivos asimilables a deuda − efectivo y equivalentes",
    example: "Una empresa ficticia de logística tiene un valor patrimonial de US$80 millones, deuda de US$20 millones y US$15 millones en caja. Su enterprise value es 80 + 20 − 15 = US$85 millones.",
    related: ["Equity value", "EV/EBITDA", "EV/EBIT", "EBITDA", "Múltiplo de valoración"], status: 'borrador' },
  { term: "Equity value", category: "Salida y valoración", alt: "valor patrimonial", def: "El equity value, o valor patrimonial, es lo que valen las acciones de una empresa, es decir, la parte del negocio que pertenece a sus accionistas. En una empresa que cotiza en bolsa se calcula multiplicando el precio de la acción por el número de acciones. En una startup se deriva de la valoración de su última ronda.",
    explanation: "**Cómo se calcula.** En una empresa listada, es el precio de la acción por las acciones en circulación. Lo más riguroso es usar las acciones diluidas, que incluyen opciones y convertibles que podrían transformarse en acciones. En una startup privada, se suele tomar la valoración post-money de la ronda más reciente: lo que los inversionistas aceptaron pagar por todo el capital después de que entrara su dinero.\n\n**Diferencia con el enterprise value.** El equity value mira solo a los accionistas. El enterprise value mira a todos los que financian el negocio, incluidos los acreedores. Para pasar de uno a otro se suma la deuda y se resta la caja.\n\n**Por qué importa.** Es el número que sirve para saber qué porcentaje de la empresa compra una inversión de cierto monto y para los múltiplos centrados en el accionista, como precio/utilidad. Un error frecuente es comparar el equity value de una empresa con el EV de otra: no miden lo mismo.",
    formula: "Equity value = precio por acción × acciones diluidas\nEquity value = enterprise value − deuda financiera + efectivo y equivalentes",
    example: "En la empresa ficticia de logística, el enterprise value es US$85 millones, la deuda US$20 millones y la caja US$15 millones. Su equity value es 85 − 20 + 15 = US$80 millones.",
    related: ["Enterprise value (EV)", "EV/EBITDA", "Múltiplo de valoración"], status: 'borrador' },
  { term: "EBITDA", category: "Métricas", alt: "utilidad antes de intereses, impuestos, depreciación y amortización", def: "EBITDA son las siglas en inglés de utilidad antes de intereses, impuestos, depreciación y amortización. Mide cuánto gana una empresa con su operación sin contar cómo se financia, cuántos impuestos paga ni el desgaste contable de sus activos. Se usa como una aproximación de la caja que genera el negocio.",
    explanation: "**Qué deja fuera.** Los intereses (que dependen de la deuda), los impuestos (que dependen del país), la depreciación (el desgaste de activos físicos como equipos) y la amortización (el desgaste de intangibles, como software o licencias). Al quitarlos, se pueden comparar empresas con deudas, países y políticas contables distintas.\n\n**Sus límites.** El EBITDA no es caja real. No descuenta las inversiones en equipos ni el capital de trabajo, ni los intereses que igual hay que pagar. Una empresa que debe invertir mucho para mantenerse puede mostrar un EBITDA alto y muy poca caja libre. Además, no existe una definición única: muchas compañías publican un \"EBITDA ajustado\" que excluye gastos como la compensación en acciones, y conviene revisar qué se ajustó.\n\n**En startups.** La mayoría de las startups en crecimiento tiene EBITDA negativo, porque reinvierten lo que ganan en crecer. Por eso, en etapas tempranas los inversionistas miran más los ingresos, el margen bruto o el ARR. El EBITDA cobra importancia al madurar, en rondas de crecimiento y en procesos de venta.",
    formula: "EBITDA = EBIT + depreciación + amortización",
    example: "La empresa ficticia de logística tiene ingresos por US$50 millones y costos operativos, sin contar depreciación ni amortización, por US$40 millones. Su EBITDA es US$10 millones, un margen de 20 %.",
    related: ["EBIT", "EV/EBITDA", "Enterprise value (EV)"], status: 'borrador' },
  { term: "EBIT", category: "Métricas", alt: "utilidad antes de intereses e impuestos, utilidad operativa", def: "El EBIT es la utilidad antes de intereses e impuestos, también llamada utilidad operativa. Muestra lo que gana una empresa con su negocio después de restar todos los costos de operar, incluidos la depreciación y la amortización, y antes de pagar los intereses de la deuda y los impuestos.",
    explanation: "**Diferencia con el EBITDA.** El EBIT sí descuenta la depreciación y la amortización, es decir, reconoce que los equipos y los desarrollos se desgastan y hay que reemplazarlos. Por eso es una medida más conservadora y, en negocios que invierten mucho en activos, refleja mejor la rentabilidad real.\n\n**Para qué se usa.** Sirve para ver cuánto rinde el negocio sin el efecto de la deuda ni de los impuestos, que cambian según el país y la estructura de capital. Es la base del margen operativo (EBIT dividido entre los ingresos) y del múltiplo EV/EBIT.\n\n**Un detalle útil.** Comparar EBITDA y EBIT ayuda a detectar empresas que capitalizan gastos, por ejemplo parte del desarrollo de software: el EBITDA se ve más sano que el EBIT porque la amortización de esos activos queda fuera del primero.",
    formula: "EBIT = ingresos − costo de ventas − gastos operativos (incluye depreciación y amortización)\nEBIT = EBITDA − depreciación − amortización",
    example: "En la empresa ficticia de logística, el EBITDA es US$10 millones y la depreciación y amortización suman US$3 millones. Su EBIT es US$7 millones, un margen operativo de 14 %.",
    related: ["EBITDA", "EV/EBIT", "Enterprise value (EV)"], status: 'borrador' },
  { term: "EV/EBITDA", category: "Salida y valoración", alt: "enterprise value to EBITDA", def: "EV/EBITDA es un múltiplo de valoración que divide el enterprise value de una empresa entre su EBITDA. Indica cuántos años de EBITDA se estarían pagando por el negocio completo. Se usa para comparar compañías entre sí y para estimar cuánto podría valer una empresa a partir de sus pares.",
    explanation: "**Cómo leerlo.** Un EV/EBITDA de 10 veces significa que el valor de la empresa equivale a diez veces su EBITDA de un año. Un múltiplo alto puede reflejar expectativas de mucho crecimiento, o que la empresa está cara. Uno bajo puede indicar poco crecimiento o más riesgo, o que está barata. Solo tiene sentido frente a comparables del mismo sector y tamaño.\n\n**Por qué se usa tanto.** Al usar el EV, no depende de cuánta deuda tenga la empresa. Al usar el EBITDA, tampoco depende de los impuestos ni de las políticas de depreciación. Por eso es habitual en compras de empresas y valoraciones por comparables.\n\n**Cuándo no sirve.** Si el EBITDA es negativo o muy pequeño, el múltiplo pierde sentido, y es lo que ocurre con la mayoría de las startups. En esos casos se usan múltiplos sobre ingresos, como EV/ingresos o EV/ARR. Además, hay que comparar el mismo tipo de EBITDA (del último año, proyectado o ajustado) en todas las empresas.",
    formula: "EV/EBITDA = enterprise value ÷ EBITDA",
    example: "La empresa ficticia de logística tiene un enterprise value de US$85 millones y un EBITDA de US$10 millones, así que su EV/EBITDA es 8,5 veces. Si empresas comparables se valoran cerca de 10 veces, la nuestra estaría por debajo de sus pares, lo que puede significar que está infravalorada o que tiene peores perspectivas.",
    related: ["Enterprise value (EV)", "EBITDA", "EV/EBIT", "Múltiplo de valoración"], status: 'borrador' },
  { term: "EV/EBIT", category: "Salida y valoración", alt: "enterprise value to EBIT", def: "EV/EBIT es un múltiplo que divide el enterprise value entre el EBIT. Muestra cuántos años de utilidad operativa se pagan por el negocio completo. Es parecido al EV/EBITDA, pero más exigente, porque ya descuenta la depreciación y la amortización de los activos.",
    explanation: "**Cuándo conviene usarlo.** En negocios que necesitan mucha inversión para mantenerse, como infraestructura, flotas o equipos, el desgaste es un costo real y el EBITDA lo esconde. El EV/EBIT lo incluye y ofrece una imagen más realista de la rentabilidad.\n\n**Comparación con el EV/EBITDA.** Para una misma empresa, y con ambas utilidades positivas, el EV/EBIT es igual o mayor que el EV/EBITDA, porque el EBIT es igual o menor que el EBITDA. Si la diferencia entre ambos múltiplos es grande, la depreciación y la amortización pesan mucho en ese negocio.\n\n**Sus límites.** Son los mismos del EV/EBITDA: no tiene sentido si el EBIT es negativo, hay que compararlo con empresas parecidas y las políticas de depreciación cambian según la empresa y el país.",
    formula: "EV/EBIT = enterprise value ÷ EBIT",
    example: "En la empresa ficticia de logística, el enterprise value es US$85 millones y el EBIT US$7 millones, así que el EV/EBIT es 12,1 veces. Con el mismo EV, su EV/EBITDA era 8,5 veces: la diferencia viene de los US$3 millones de depreciación y amortización.",
    related: ["EBIT", "EBITDA", "EV/EBITDA", "Enterprise value (EV)"], status: 'borrador' },
  { term: "Múltiplo de valoración", category: "Salida y valoración", alt: "valuation multiple", def: "Un múltiplo de valoración es una razón que relaciona el valor de una empresa con una medida de su desempeño, como los ingresos, el EBITDA o la utilidad. Sirve para estimar cuánto vale una compañía comparándola con otras parecidas, sin tener que proyectar uno por uno todos sus flujos futuros.",
    explanation: "**Cómo funciona.** Se elige una medida (ingresos, EBITDA, utilidad, usuarios), se calcula el múltiplo en empresas comparables y se aplica a la que se quiere valorar. Si empresas similares se valoran a 8 veces su EBITDA y la tuya tiene un EBITDA de US$5 millones, el valor de referencia sería US$40 millones.\n\n**Tipos comunes.** Los que parten del valor empresa, como EV/ingresos, EV/EBITDA y EV/EBIT, y los que parten del valor patrimonial, como precio/utilidad. En startups con pérdidas se usan los de ingresos o ARR. En empresas maduras, los de EBITDA o utilidades.\n\n**Qué cuidar.** Los comparables deben ser del mismo sector, de tamaño parecido y medirse en el mismo periodo. En América Latina suelen ser pocas las empresas tecnológicas que cotizan, así que muchos múltiplos salen de transacciones privadas o de otros mercados, con ajustes por riesgo. Un múltiplo es una referencia, no un precio: el valor final depende del crecimiento, del riesgo y del momento del mercado.",
    formula: "Múltiplo = valor de la empresa (EV o equity value) ÷ medida de desempeño\nValor estimado = múltiplo de comparables × medida de desempeño de la empresa",
    example: "Si compañías comparables se valoran a 8 veces su EBITDA y una empresa tiene un EBITDA de US$5 millones, su valor de referencia es 8 × 5 = US$40 millones.",
    related: ["EV/EBITDA", "EV/EBIT", "Enterprise value (EV)", "Equity value"], status: 'borrador' },
]

export function slugifyTerm(term: string): string {
  return term
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}
