-- Menciones de startups y fondos VC en los posts ("Mencionados en este artículo").
-- sala_companies es una entidad reutilizable: una empresa puede aparecer en
-- muchos posts. radar_deal_id la enlaza a su ficha en /radar cuando existe.
-- Lectura pública; escritura de empresas solo para Nebbuler Oficial; las
-- menciones las edita el dueño del post.
create table if not exists sala_companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null check (kind in ('startup', 'fondo_vc')),
  logo_url text,
  website_url text,
  radar_deal_id uuid references sala_radar_deals(id) on delete set null,
  created_at timestamptz not null default now()
);

create unique index if not exists sala_companies_name_kind_key
  on sala_companies (lower(name), kind);

create table if not exists sala_post_mentions (
  post_id uuid not null references sala_posts(id) on delete cascade,
  company_id uuid not null references sala_companies(id) on delete cascade,
  primary key (post_id, company_id)
);

alter table sala_companies enable row level security;
alter table sala_post_mentions enable row level security;

create policy "sala_companies: select public"
  on sala_companies for select
  using (true);

create policy "sala_companies: insert official"
  on sala_companies for insert
  with check (
    exists (
      select 1 from sala_creators c
      where c.user_id = auth.uid() and c.is_official = true
    )
  );

create policy "sala_companies: update official"
  on sala_companies for update
  using (
    exists (
      select 1 from sala_creators c
      where c.user_id = auth.uid() and c.is_official = true
    )
  );

create policy "sala_companies: delete official"
  on sala_companies for delete
  using (
    exists (
      select 1 from sala_creators c
      where c.user_id = auth.uid() and c.is_official = true
    )
  );

create policy "sala_post_mentions: select public"
  on sala_post_mentions for select
  using (true);

create policy "sala_post_mentions: write owner"
  on sala_post_mentions for all
  using (
    exists (
      select 1 from sala_posts p
      join sala_creators c on c.id = p.creator_id
      where p.id = sala_post_mentions.post_id and c.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from sala_posts p
      join sala_creators c on c.id = p.creator_id
      where p.id = sala_post_mentions.post_id and c.user_id = auth.uid()
    )
  );
