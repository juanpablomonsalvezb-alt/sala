-- Registro de envíos del boletín de divulgación (últimas columnas + últimas
-- rondas del Radar) a sala_newsletter_subscribers. Esa tabla existía desde
-- antes (registro.page, founder-subscribe-form, SubscribeWidget escriben
-- ahí) pero nada la leía para mandar nada — era un callejón sin salida.
-- Este log es lo que el dashboard de Nebbuler Oficial lee para mostrar
-- "último envío" y el conteo de destinatarios.
create table if not exists sala_newsletter_digest_log (
  id uuid primary key default gen_random_uuid(),
  sent_at timestamptz not null default now(),
  recipients_count integer not null default 0,
  posts_included integer not null default 0,
  deals_included integer not null default 0
);

alter table sala_newsletter_digest_log enable row level security;

-- Solo lectura para Nebbuler Oficial (panel de control); escritura solo
-- service role (el cron/la acción del dashboard usan el admin client).
create policy "sala_newsletter_digest_log: select official"
  on sala_newsletter_digest_log for select
  using (
    exists (
      select 1 from sala_creators c
      where c.user_id = auth.uid() and c.is_official = true
    )
  );
