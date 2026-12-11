-- Perfil público del fundador, editable desde /dashboard/admin/fundador.
-- Una sola fila (id = 1). Lo que esté en null cae en los valores por defecto de src/lib/founder.ts.
create table if not exists sala_founder_profile (
  id int primary key default 1 check (id = 1),
  role text,
  location text,
  short_bio text,
  bio text,
  photo_url text,
  email text,
  links jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
alter table sala_founder_profile enable row level security;
