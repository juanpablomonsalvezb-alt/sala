-- Semillero: perfiles completos por startup + solicitudes de presentación.
-- Todo nullable o con default: las filas existentes siguen funcionando igual.

alter table sala_semillero
  add column if not exists slug text,
  add column if not exists startup_id uuid references sala_founder_startups(id) on delete set null,
  add column if not exists problem text,
  add column if not exists solution text,
  add column if not exists founders jsonb not null default '[]'::jsonb,
  add column if not exists looking_for text[] not null default '{}',
  add column if not exists metrics jsonb not null default '[]'::jsonb,
  add column if not exists cover_url text,
  add column if not exists badges text[] not null default '{}',
  add column if not exists is_featured boolean not null default false,
  add column if not exists updated_at timestamptz not null default now();

-- Slug para las filas que ya existen (sin tildes, con sufijo si se repite).
with base as (
  select id, created_at,
         trim(both '-' from lower(regexp_replace(
           translate(name, 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunAEIOUUN'),
           '[^a-zA-Z0-9]+', '-', 'g'))) as s
    from sala_semillero
   where slug is null
), ranked as (
  select id, s, row_number() over (partition by s order by created_at, id) as rn
    from base
)
update sala_semillero t
   set slug = case when r.rn = 1 then r.s else r.s || '-' || r.rn end
  from ranked r
 where t.id = r.id and r.s <> '';

create unique index if not exists sala_semillero_slug_key on sala_semillero (slug);
create unique index if not exists sala_semillero_startup_key
  on sala_semillero (startup_id) where startup_id is not null;

-- "Quiero conocerlos": solicitudes de presentación. Solo el servidor las
-- escribe y las lee (sin políticas para anon/authenticated).
create table if not exists sala_semillero_intros (
  id uuid primary key default gen_random_uuid(),
  semillero_id uuid not null references sala_semillero(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200),
  who text not null check (who in ('inversor', 'cliente', 'medio', 'mentor', 'otro')),
  org text,
  message text not null check (char_length(message) between 10 and 1000),
  status text not null default 'nueva' check (status in ('nueva', 'presentada', 'descartada')),
  created_at timestamptz not null default now()
);

create index if not exists sala_semillero_intros_created_idx
  on sala_semillero_intros (created_at desc);

alter table sala_semillero_intros enable row level security;
