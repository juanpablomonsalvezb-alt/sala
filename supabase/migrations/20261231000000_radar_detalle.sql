-- Radar: detalle de cada ronda. Los datos públicos van en sala_radar_deals; los
-- internos (etiquetas, notas, fuente secundaria) en una tabla aparte que solo
-- lee la cuenta oficial, porque sala_radar_deals se puede leer con la clave pública.
alter table sala_radar_deals
  add column if not exists amount_usd bigint check (amount_usd > 0),
  add column if not exists lead_investor text,
  add column if not exists co_investors text[],
  add column if not exists post_valuation_usd bigint check (post_valuation_usd > 0),
  add column if not exists stake_sold_pct numeric(5,2) check (stake_sold_pct between 0 and 100),
  add column if not exists founders_stake_pct numeric(5,2) check (founders_stake_pct between 0 and 100),
  add column if not exists use_of_funds text,
  add column if not exists source_title text,
  add column if not exists source_outlet text,
  add column if not exists source_url text check (source_url like 'https://%'),
  add column if not exists source_date date,
  add column if not exists column_url text check (column_url like 'https://%');

create table if not exists sala_radar_deals_internal (
  deal_id uuid primary key references sala_radar_deals(id) on delete cascade,
  tags text[] not null default '{}',
  notes text,
  consulted_on date,
  source2_title text,
  source2_outlet text,
  source2_url text,
  source2_date date
);

alter table sala_radar_deals_internal enable row level security;
revoke all on sala_radar_deals_internal from anon;

drop policy if exists "radar internal: official" on sala_radar_deals_internal;
create policy "radar internal: official" on sala_radar_deals_internal
  for all to authenticated
  using (exists (select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official))
  with check (exists (select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official));

-- Las rondas ocultas dejan de ser legibles desde fuera.
drop policy if exists "sala_radar_deals: select public" on sala_radar_deals;
create policy "sala_radar_deals: select public" on sala_radar_deals for select
  using (is_active or exists (
    select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official));
