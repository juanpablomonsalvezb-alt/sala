-- Postulaciones de startups/ideas al programa de fundadores de Nebbuler.
-- Postular es público (sin cuenta), pero los datos son privados: solo la cuenta
-- oficial puede leerlos y cambiar el estado. El consentimiento es obligatorio.
create table if not exists sala_founder_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200),
  linkedin_url text,
  company_name text not null check (char_length(company_name) between 1 and 120),
  stage text not null check (stage in ('idea', 'prototipo', 'primeros_clientes', 'operando')),
  sector text,
  description text not null check (char_length(description) between 20 and 1000),
  website_url text,
  consent boolean not null check (consent = true),
  status text not null default 'nuevo'
    check (status in ('nuevo', 'en_evaluacion', 'aceptado', 'no_por_ahora')),
  created_at timestamptz not null default now()
);

alter table sala_founder_applications enable row level security;

create policy "sala_founder_applications: insert public"
  on sala_founder_applications for insert
  to anon, authenticated
  with check (status = 'nuevo');

create policy "sala_founder_applications: select official"
  on sala_founder_applications for select
  to authenticated
  using (
    exists (
      select 1 from sala_creators c
      where c.user_id = auth.uid() and c.is_official = true
    )
  );

create policy "sala_founder_applications: update official"
  on sala_founder_applications for update
  to authenticated
  using (
    exists (
      select 1 from sala_creators c
      where c.user_id = auth.uid() and c.is_official = true
    )
  );
