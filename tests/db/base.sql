-- Imitación mínima de Supabase para probar las migraciones en un Postgres en memoria.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (bucket_id text, name text, primary key (bucket_id, name));
alter table storage.objects enable row level security;
create function storage.foldername(n text) returns text[] language sql immutable as $$ select string_to_array(n, '/') $$;

create table sala_profiles (id uuid primary key, email text not null, full_name text, avatar_url text, is_superadmin boolean not null default false, is_creator boolean not null default false, phone_number text, phone_verified boolean, created_at timestamptz not null default now());
create table sala_creators (id uuid primary key default gen_random_uuid(), user_id uuid not null references sala_profiles(id), name text not null, slug text not null unique, specialty text not null default '', bio text not null default '', publication_name text, price_clp int not null default 0, is_official boolean not null default false, created_at timestamptz not null default now());
create table sala_posts (
  id uuid primary key default gen_random_uuid(), creator_id uuid not null references sala_creators(id) on delete cascade,
  title text not null, slug text not null, excerpt text, content text not null default '', is_free boolean not null default false,
  published_at timestamptz, read_time_minutes int not null default 1, created_at timestamptz not null default now(),
  view_count int default 0, post_type text not null default 'post', column_kind text not null default 'analisis',
  cover_image_url text, cover_focus_x int not null default 50, cover_focus_y int not null default 0,
  revista_pdf_path text, revista_pdf_name text, revista_pdf_size int,
  category text, sector text, tags text[] not null default '{}', meta_description text,
  subtitle text, cover_alt text, summary text[], fact_date date, fact_date_confirmed boolean, country text,
  countries_extra text[], sectors_extra text[], stage text,
  unique (creator_id, slug)
);
create table sala_radar_deals (id uuid primary key default gen_random_uuid(), company_name text, website_url text);
create table sala_semillero (id uuid primary key default gen_random_uuid(), slug text, name text, country_name text, website_url text, tagline text, logo_url text, is_active boolean default true, startup_id uuid, updated_at timestamptz default now());
create table sala_subscriptions (id uuid primary key default gen_random_uuid(), subscriber_id uuid, creator_id uuid, status text, channel_preference text);

alter table sala_posts enable row level security;
alter table sala_semillero enable row level security;
-- Las mismas políticas de lectura y escritura que tiene producción (verificadas 2026-12-27).
create policy "All posts metadata visible to everyone" on sala_posts for select using (published_at is not null);
create policy "select drafts owner" on sala_posts for select using (published_at is null and exists (select 1 from sala_creators c where c.id = creator_id and c.user_id = auth.uid()));
create policy "insert own" on sala_posts for insert with check (exists (select 1 from sala_creators c where c.id = creator_id and c.user_id = auth.uid()));
create policy "update own" on sala_posts for update using (exists (select 1 from sala_creators c where c.id = creator_id and c.user_id = auth.uid()));
create policy "delete own" on sala_posts for delete using (exists (select 1 from sala_creators c where c.id = creator_id and c.user_id = auth.uid()));

grant usage on schema public, auth, storage to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
grant all on all tables in schema public, storage to anon, authenticated, service_role;
grant select on auth.users to service_role;
