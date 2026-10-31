-- Portal privado de Nebbuler Fundadores.
-- Una startup nace cuando el equipo aprueba una postulación y envía la invitación.
-- El fundador reclama la invitación con su token (una sola vez) y queda como dueño.
-- Las escrituras del equipo (invitar, mover hitos, gestionar testers) pasan por el
-- service client en server actions, tras verificar is_official. El fundador solo
-- escribe lo suyo, con RLS.

create table if not exists sala_founder_startups (
  id uuid primary key default gen_random_uuid(),
  application_id uuid unique references sala_founder_applications(id) on delete set null,
  owner_user_id uuid references auth.users(id) on delete set null,
  invite_token text unique,
  invite_email text,
  invited_at timestamptz,
  claimed_at timestamptz,
  name text not null check (char_length(name) between 1 and 120),
  founder_name text check (char_length(founder_name) <= 120),
  founder_role text check (char_length(founder_role) <= 60),
  country text check (char_length(country) <= 60),
  stage text check (stage in ('idea', 'prototipo', 'primeros_clientes', 'operando')),
  sector text check (char_length(sector) <= 60),
  website_url text check (char_length(website_url) <= 300),
  pitch text check (char_length(pitch) <= 600),
  ask text check (char_length(ask) <= 200),
  showcase_consent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists sala_founder_milestones (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references sala_founder_startups(id) on delete cascade,
  kind text not null check (kind in ('producto', 'cliente', 'ingresos', 'equipo', 'premio', 'ronda', 'otro')),
  title text not null check (char_length(title) between 3 and 140),
  body text not null check (char_length(body) between 10 and 2000),
  status text not null default 'enviado'
    check (status in ('enviado', 'en_revision', 'columna', 'boletin', 'descartado')),
  team_note text check (char_length(team_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists sala_founder_tester_requests (
  id uuid primary key default gen_random_uuid(),
  startup_id uuid not null references sala_founder_startups(id) on delete cascade,
  profile text not null check (char_length(profile) between 5 and 500),
  zone text not null check (zone in ('pais', 'ciudad', 'latam')),
  task text not null check (task in ('prueba_30', 'sesion_guiada', 'uso_semana')),
  quantity int not null check (quantity between 1 and 100),
  status text not null default 'solicitado'
    check (status in ('solicitado', 'confirmado', 'en_curso', 'entregado', 'cancelado')),
  team_note text check (char_length(team_note) <= 1000),
  created_at timestamptz not null default now()
);

create index if not exists sala_founder_milestones_startup_idx on sala_founder_milestones(startup_id, created_at desc);
create index if not exists sala_founder_tester_requests_startup_idx on sala_founder_tester_requests(startup_id, created_at desc);

alter table sala_founder_startups enable row level security;
alter table sala_founder_milestones enable row level security;
alter table sala_founder_tester_requests enable row level security;

-- Startups: el dueño lee y edita solo su ficha (columnas acotadas más abajo).
create policy "founder_startups: owner select" on sala_founder_startups
  for select to authenticated using (owner_user_id = auth.uid());
create policy "founder_startups: owner update" on sala_founder_startups
  for update to authenticated using (owner_user_id = auth.uid()) with check (owner_user_id = auth.uid());
create policy "founder_startups: official select" on sala_founder_startups
  for select to authenticated
  using (exists (select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official = true));

revoke update on sala_founder_startups from authenticated;
grant update (name, founder_name, founder_role, country, stage, sector, website_url, pitch, ask, showcase_consent, updated_at)
  on sala_founder_startups to authenticated;

-- Hitos: el dueño los ve y los envía (siempre como 'enviado'). El equipo los mueve.
create policy "founder_milestones: owner select" on sala_founder_milestones
  for select to authenticated
  using (exists (select 1 from sala_founder_startups s where s.id = startup_id and s.owner_user_id = auth.uid()));
create policy "founder_milestones: owner insert" on sala_founder_milestones
  for insert to authenticated
  with check (
    status = 'enviado'
    and exists (select 1 from sala_founder_startups s where s.id = startup_id and s.owner_user_id = auth.uid())
  );
create policy "founder_milestones: official select" on sala_founder_milestones
  for select to authenticated
  using (exists (select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official = true));

-- Testers: igual que hitos.
create policy "founder_testers: owner select" on sala_founder_tester_requests
  for select to authenticated
  using (exists (select 1 from sala_founder_startups s where s.id = startup_id and s.owner_user_id = auth.uid()));
create policy "founder_testers: owner insert" on sala_founder_tester_requests
  for insert to authenticated
  with check (
    status = 'solicitado'
    and exists (select 1 from sala_founder_startups s where s.id = startup_id and s.owner_user_id = auth.uid())
  );
create policy "founder_testers: official select" on sala_founder_tester_requests
  for select to authenticated
  using (exists (select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official = true));

-- Reclamar invitación: una sola vez, vigente 30 días, solo con sesión iniciada.
create or replace function sala_claim_founder_invite(p_token text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'auth required';
  end if;

  update sala_founder_startups
     set owner_user_id = auth.uid(),
         claimed_at = now(),
         invite_token = null
   where invite_token = p_token
     and owner_user_id is null
     and invited_at > now() - interval '30 days'
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function sala_claim_founder_invite(text) from public;
grant execute on function sala_claim_founder_invite(text) to authenticated;
