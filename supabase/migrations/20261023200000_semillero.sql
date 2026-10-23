-- Semillero: proyectos que apenas empiezan (sin ronda). Curado por Nebbuler Oficial.
-- Lectura pública solo de filas activas; escritura solo para la cuenta oficial.
create table if not exists sala_semillero (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  tagline text not null check (char_length(tagline) between 1 and 200),
  country_name text not null,
  flag_emoji text not null default '',
  stage text not null check (stage in ('idea', 'prototipo', 'primeros_clientes', 'operando')),
  sector text,
  founder_name text,
  milestone text check (milestone is null or char_length(milestone) <= 160),
  website_url text,
  linkedin_url text,
  logo_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  application_id uuid references sala_founder_applications(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table sala_semillero enable row level security;

drop policy if exists "sala_semillero: select active" on sala_semillero;
create policy "sala_semillero: select active"
  on sala_semillero for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "sala_semillero: official all" on sala_semillero;
create policy "sala_semillero: official all"
  on sala_semillero for all
  to authenticated
  using (exists (select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official = true))
  with check (exists (select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official = true));
