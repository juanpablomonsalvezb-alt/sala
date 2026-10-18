-- Radar de funding: lista corta de rondas destacadas de la semana, mostrada
-- en el home. Lectura pública; escritura solo para la cuenta Nebbuler Oficial
-- (sala_creators.is_official = true) — primera política RLS de este tipo en
-- el repo, no es ownership por creator_id como en sala_posts.
create table if not exists sala_radar_deals (
  id uuid primary key default gen_random_uuid(),
  country_name text not null,
  flag_emoji text not null default '',
  amount_label text not null,
  startup_name text not null,
  stage text not null,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table sala_radar_deals enable row level security;

create policy "sala_radar_deals: select public"
  on sala_radar_deals for select
  using (true);

create policy "sala_radar_deals: insert official"
  on sala_radar_deals for insert
  with check (
    exists (
      select 1 from sala_creators c
      where c.user_id = auth.uid() and c.is_official = true
    )
  );

create policy "sala_radar_deals: update official"
  on sala_radar_deals for update
  using (
    exists (
      select 1 from sala_creators c
      where c.user_id = auth.uid() and c.is_official = true
    )
  );

create policy "sala_radar_deals: delete official"
  on sala_radar_deals for delete
  using (
    exists (
      select 1 from sala_creators c
      where c.user_id = auth.uid() and c.is_official = true
    )
  );
