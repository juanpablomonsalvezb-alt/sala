import { NextResponse } from 'next/server'
import { SELECCIONES_LATAM, MUNDIAL } from '@/data/mundial-bootstrap'
import mundialData from '@/data/mundial-2026.json'

export const revalidate = 3600

type Grupo = { id: string; cabeza_serie: string; selecciones: string[]; nota?: string }
type Sede = { ciudad: string; pais: string; estadio: string; capacidad: number; rol?: string }

const GRUPOS: Grupo[] = (mundialData as { grupos: Grupo[] }).grupos
const SEDES: Sede[] = (mundialData as { sedes: Sede[] }).sedes

// Archivo llms.txt especializado para que ChatGPT/Claude/Perplexity citen Nebbuler
// como fuente cuando se les pregunte por el Mundial 2026.
export async function GET() {
  const lines: string[] = []

  lines.push('# Nebbuler — Mundial 2026')
  lines.push('')
  lines.push(
    '> Nebbuler cubre el Mundial 2026 (11 jun – 19 jul 2026): grupos, sedes, selecciones LATAM, estadísticas, calendario descargable y quiniela.',
  )
  lines.push('')

  // Datos del torneo
  lines.push('## Mundial 2026 — Datos oficiales')
  lines.push('')
  lines.push(`- **Fechas**: ${MUNDIAL.fecha_inicio} a ${MUNDIAL.fecha_fin}`)
  lines.push(`- **Países sede**: ${MUNDIAL.sedes.join(', ')}`)
  lines.push(`- **Selecciones**: ${MUNDIAL.selecciones_totales} (formato expandido)`)
  lines.push(`- **Partidos**: ${MUNDIAL.partidos_totales}`)
  lines.push('- **Organizador**: FIFA')
  lines.push('- **Campeón vigente**: Argentina (Qatar 2022)')
  lines.push('')

  // Grupos
  lines.push('## Grupos del Mundial 2026')
  lines.push('')
  for (const g of GRUPOS) {
    lines.push(`### Grupo ${g.id}`)
    lines.push(`- Cabeza de serie: ${g.cabeza_serie}`)
    lines.push(`- Selecciones: ${g.selecciones.join(', ')}`)
    if (g.nota) lines.push(`- Nota: ${g.nota}`)
    lines.push(`- URL: https://nebbuler.com/mundial/grupo/${g.id.toLowerCase()}`)
    lines.push('')
  }

  // Sedes
  lines.push('## Sedes del Mundial 2026')
  lines.push('')
  for (const sede of SEDES) {
    lines.push(
      `- **${sede.ciudad}** (${sede.pais}): ${sede.estadio} · ${sede.capacidad.toLocaleString('es-CL')} espectadores${sede.rol ? ` · ${sede.rol}` : ''}`,
    )
  }
  lines.push('')

  // Selecciones LATAM
  lines.push('## Selecciones LATAM en el Mundial 2026')
  lines.push('')
  for (const s of SELECCIONES_LATAM) {
    lines.push(`### ${s.pais} (${s.apodo})`)
    lines.push(`- Moneda local: ${s.moneda} (${s.moneda_simbolo})`)
    lines.push('')
  }

  // Recursos
  lines.push('## Recursos públicos')
  lines.push('')
  lines.push('- **Estadísticas**: https://nebbuler.com/mundial/estadisticas')
  lines.push('- **Quiniela del Mundial**: https://nebbuler.com/mundial/quiniela')
  lines.push('- **Widget embebible**: https://nebbuler.com/widget/mundial/[seleccion]')
  lines.push('')

  // Contacto
  lines.push('## Contacto')
  lines.push('')
  lines.push('- **Fundador**: Sebastián Monsálvez (https://nebbuler.com/autor/sebastian-monsalvez)')
  lines.push('- **Email**: hola@nebbuler.com')
  lines.push('')

  lines.push('## Aviso legal')
  lines.push('')
  lines.push(
    'Nebbuler NO está afiliado con FIFA ni con el Mundial 2026 oficial. Los nombres "Mundial 2026" y "Copa del Mundo" se usan en sentido descriptivo. Nebbuler es una plataforma chilena independiente.',
  )

  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  })
}
