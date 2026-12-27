-- Especiales editoriales y vistas previas privadas. Reversión: supabase/rollback/
-- Requiere sala_es_admin() (20261228000000, ya aplicada).

-- 1. Formato de publicación
alter table sala_posts
  add column if not exists article_format text not null default 'standard'
    check (article_format in ('standard', 'special')),
  add column if not exists special_content jsonb,
  add column if not exists special_startup_id uuid references sala_startups_seguidas(id) on delete set null,
  add column if not exists replace_historia boolean not null default false;

alter table sala_posts drop constraint if exists sala_posts_special_content;
alter table sala_posts add constraint sala_posts_special_content
  check (article_format = 'standard' or coalesce(jsonb_typeof(special_content) = 'object', false));

-- Solo la cuenta oficial crea especiales o enlaza una startup.
create or replace function public.sala_especial_validar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (new.article_format = 'special' or new.special_startup_id is not null)
     and not exists (select 1 from sala_creators c where c.id = new.creator_id and c.is_official) then
    raise exception 'Solo Nebbuler puede crear especiales';
  end if;
  return new;
end $$;
drop trigger if exists sala_especial_validar on sala_posts;
create trigger sala_especial_validar before insert or update on sala_posts
  for each row execute function public.sala_especial_validar();

-- 2. Imágenes del especial: créditos y permisos (los datos privados no van en el contenido)
create table if not exists sala_post_assets (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references sala_posts(id) on delete cascade,
  storage_path text not null unique,
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  mime text not null check (mime in ('image/jpeg', 'image/png', 'image/webp')),
  width int not null check (width > 0),
  height int not null check (height > 0),
  bytes int not null check (bytes > 0),
  credit text not null default '',
  provenance text not null default '',
  permission text not null default 'pendiente' check (permission in ('pendiente', 'autorizada', 'restringida')),
  permission_ref text,
  permission_by uuid,
  permission_at timestamptz,
  created_at timestamptz not null default now(),
  unique (post_id, sha256),
  check (permission <> 'autorizada' or (coalesce(btrim(permission_ref), '') <> '' and permission_at is not null))
);
alter table sala_post_assets enable row level security;
drop policy if exists "sala_post_assets: owner" on sala_post_assets;
create policy "sala_post_assets: owner" on sala_post_assets for all to authenticated
  using (exists (select 1 from sala_posts p join sala_creators c on c.id = p.creator_id
                 where p.id = post_id and c.user_id = auth.uid()))
  with check (exists (select 1 from sala_posts p join sala_creators c on c.id = p.creator_id
                      where p.id = post_id and c.user_id = auth.uid()));

-- 3. Enlaces privados: se guarda el hash y una copia cifrada, nunca el token
create table if not exists sala_preview_links (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references sala_posts(id) on delete cascade,
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  token_cifrado text not null,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  check (expires_at <= created_at + interval '7 days')
);
create unique index if not exists sala_preview_links_activo
  on sala_preview_links (post_id) where revoked_at is null;
alter table sala_preview_links enable row level security;
drop policy if exists "sala_preview_links: owner select" on sala_preview_links;
create policy "sala_preview_links: owner select" on sala_preview_links for select to authenticated
  using (exists (select 1 from sala_posts p join sala_creators c on c.id = p.creator_id
                 where p.id = post_id and c.user_id = auth.uid()));
drop policy if exists "sala_preview_links: owner insert" on sala_preview_links;
create policy "sala_preview_links: owner insert" on sala_preview_links for insert to authenticated
  with check (exists (select 1 from sala_posts p join sala_creators c on c.id = p.creator_id
                      where p.id = post_id and c.user_id = auth.uid() and p.published_at is null));
drop policy if exists "sala_preview_links: owner update" on sala_preview_links;
create policy "sala_preview_links: owner update" on sala_preview_links for update to authenticated
  using (exists (select 1 from sala_posts p join sala_creators c on c.id = p.creator_id
                 where p.id = post_id and c.user_id = auth.uid()));
revoke delete on sala_preview_links from anon, authenticated;

-- 4. Al publicar se revocan los enlaces; historia_path sigue a la publicación
create or replace function public.sala_post_efectos() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  autor text;
  ruta_vieja text;
  ruta_nueva text;
begin
  if tg_op = 'DELETE' then
    select slug into autor from sala_creators where id = old.creator_id;
    update sala_startups_seguidas set historia_path = null
      where historia_path = '/' || autor || '/' || old.slug
        and (not visible or sitio_url is not null or ficha_path is not null);
    return old;
  end if;

  select slug into autor from sala_creators where id = new.creator_id;
  ruta_nueva := '/' || autor || '/' || new.slug;

  if tg_op = 'UPDATE' then
    ruta_vieja := '/' || autor || '/' || old.slug;
    if old.slug <> new.slug then
      update sala_startups_seguidas set historia_path = ruta_nueva where historia_path = ruta_vieja;
    end if;
    -- Despublicar: se quita el enlace si la tarjeta tiene otro. Si no, queda guardado
    -- y la portada ya lo oculta mientras la columna no esté publicada.
    if old.published_at is not null and new.published_at is null then
      update sala_startups_seguidas set historia_path = null
        where historia_path = ruta_nueva
          and (not visible or sitio_url is not null or ficha_path is not null);
    end if;
  end if;

  if new.published_at is not null then
    update sala_preview_links set revoked_at = now() where post_id = new.id and revoked_at is null;
    if new.article_format = 'special' and new.special_startup_id is not null
       and (tg_op = 'INSERT' or old.published_at is null
            or old.special_startup_id is distinct from new.special_startup_id) then
      update sala_startups_seguidas set historia_path = ruta_nueva
        where id = new.special_startup_id and (historia_path is null or new.replace_historia);
    end if;
  end if;
  return new;
end $$;
drop trigger if exists sala_post_efectos on sala_posts;
create trigger sala_post_efectos after insert or update of published_at, slug, special_startup_id or delete
  on sala_posts for each row execute function public.sala_post_efectos();

-- 5. Fuentes: fecha de consulta, fuentes privadas y borradores no legibles por el público
alter table sala_post_sources
  add column if not exists consulted_at date,
  add column if not exists is_public boolean not null default true,
  add column if not exists is_own boolean not null default false;

-- Referencia interna de cada fuente: tabla aparte porque una fuente puede ser pública
-- y su referencia no. Solo el autor la lee.
create table if not exists sala_post_source_notes (
  source_id uuid primary key references sala_post_sources(id) on delete cascade,
  internal_ref text not null
);
alter table sala_post_source_notes enable row level security;
drop policy if exists "sala_post_source_notes: owner" on sala_post_source_notes;
create policy "sala_post_source_notes: owner" on sala_post_source_notes for all to authenticated
  using (exists (select 1 from sala_post_sources s join sala_posts p on p.id = s.post_id
                 join sala_creators c on c.id = p.creator_id
                 where s.id = source_id and c.user_id = auth.uid()))
  with check (exists (select 1 from sala_post_sources s join sala_posts p on p.id = s.post_id
                      join sala_creators c on c.id = p.creator_id
                      where s.id = source_id and c.user_id = auth.uid()));

create or replace function public.sala_post_publicado(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from sala_posts where id = p and published_at is not null and published_at <= now())
$$;

-- El dueño sigue viendo y editando todo con las políticas "write owner" ya existentes.
drop policy if exists "sala_post_sources: select public" on sala_post_sources;
create policy "sala_post_sources: select public" on sala_post_sources for select
  using (is_public and public.sala_post_publicado(post_id));
drop policy if exists "sala_post_mentions: select public" on sala_post_mentions;
create policy "sala_post_mentions: select public" on sala_post_mentions for select
  using (public.sala_post_publicado(post_id));

-- 6. Bucket privado para las imágenes de especiales
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('especiales', 'especiales', false, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "especiales_admin" on storage.objects;
create policy "especiales_admin" on storage.objects for all to authenticated
  using (bucket_id = 'especiales' and public.sala_es_admin())
  with check (bucket_id = 'especiales' and public.sala_es_admin());
