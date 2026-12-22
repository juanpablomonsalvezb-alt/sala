-- Columnas completas (entrega 1): bajada, resumen en 3 líneas, fecha del hecho,
-- clasificación (país, sector, etapa) y fuentes. Todo nullable: las columnas
-- actuales no se tocan. La regla de "completa" se aplica al publicar, en el
-- servidor, no en la base. No borra columnas ni datos.
alter table sala_posts
  add column if not exists subtitle text,
  add column if not exists cover_alt text,
  add column if not exists summary text[],
  add column if not exists fact_date date,
  add column if not exists fact_date_confirmed boolean,
  add column if not exists country text,
  add column if not exists countries_extra text[],
  add column if not exists sectors_extra text[],
  add column if not exists stage text;
-- Sector principal: se reutiliza la columna existente sala_posts.sector.

create table if not exists sala_post_sources (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references sala_posts(id) on delete cascade,
  position int not null default 0,
  title text not null,
  publisher text,
  url text not null,
  source_date date,
  kind text not null check (kind in ('primaria', 'prensa', 'dato', 'declarado')),
  created_at timestamptz not null default now()
);

create index if not exists sala_post_sources_post_idx on sala_post_sources (post_id, position);

alter table sala_post_sources enable row level security;

create policy "sala_post_sources: select public"
  on sala_post_sources for select
  using (true);

create policy "sala_post_sources: write owner"
  on sala_post_sources for all
  using (
    exists (
      select 1 from sala_posts p
      join sala_creators c on c.id = p.creator_id
      where p.id = sala_post_sources.post_id and c.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from sala_posts p
      join sala_creators c on c.id = p.creator_id
      where p.id = sala_post_sources.post_id and c.user_id = auth.uid()
    )
  );
