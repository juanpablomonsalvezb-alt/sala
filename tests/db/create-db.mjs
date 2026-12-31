// Base en memoria: esquema mínimo + las migraciones reales del repositorio.
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

const MIGRATIONS = [
  '20261016000000_radar_deals.sql',
  '20261021000000_radar_deals_directory.sql',
  '20261205000000_radar_home_position.sql',
  '20261211000000_radar_announced_on.sql',
  '20261231000000_radar_detalle.sql',
  '20261022100000_post_mentions.sql',
  '20261028100000_company_kind_corporacion.sql',
  '20261221000000_columnas_completas.sql',
  '20261227000000_startups_seguidas.sql',
  '20261228000000_admin_startups.sql',
  '20261229000000_especiales_previews.sql',
  '20261230000000_franja_portada.sql',
]

export const IDS = {
  official: '00000000-0000-4000-8000-000000000001',
  officialCreator: '00000000-0000-4000-8000-0000000000c1',
  other: '00000000-0000-4000-8000-000000000002',
  otherCreator: '00000000-0000-4000-8000-0000000000c2',
}

export async function createDb() {
  const db = new PGlite()
  const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
  await db.exec(read('./base.sql'))
  // Las columnas de sala_post_sources y compañía ya vienen en base.sql para sala_posts.
  for (const m of MIGRATIONS) await db.exec(read(`../../supabase/migrations/${m}`))
  await db.exec(`
    insert into sala_profiles (id, email) values ('${IDS.official}', 'oficial@prueba.test'), ('${IDS.other}', 'otra@prueba.test');
    insert into auth.users (id, email) select id, email from sala_profiles;
    insert into sala_creators (id, user_id, name, slug, specialty, bio, is_official) values
      ('${IDS.officialCreator}', '${IDS.official}', 'Nebbuler', 'nebbuler', 'medio', 'prueba', true),
      ('${IDS.otherCreator}', '${IDS.other}', 'Otra persona', 'otra', 'prueba', 'prueba', false);
  `)
  return db
}

/** Ejecuta consultas con el rol y la identidad indicados, como lo hace Supabase. */
export function as(db, role, userId, run) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [userId ?? ''])
    await tx.exec(`set local role ${role}`)
    return run(tx)
  })
}
