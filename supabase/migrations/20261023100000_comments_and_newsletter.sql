-- Comentarios en columnas + lista del boletín.

-- ── Comentarios ──────────────────────────────────────────────────────────────
-- Publicación inmediata. La cuenta oficial puede ocultar (is_hidden) sin borrar.
create table if not exists sala_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references sala_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 120),
  body text not null check (char_length(body) between 2 and 1500),
  is_hidden boolean not null default false,
  reported_count int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists sala_comments_post_idx
  on sala_comments (post_id, created_at) where is_hidden = false;

alter table sala_comments enable row level security;

create policy "sala_comments: read visible"
  on sala_comments for select
  to anon, authenticated
  using (is_hidden = false);

create policy "sala_comments: insert own"
  on sala_comments for insert
  to authenticated
  with check (user_id = auth.uid() and is_hidden = false and reported_count = 0);

create policy "sala_comments: delete own"
  on sala_comments for delete
  to authenticated
  using (user_id = auth.uid());

-- La cuenta oficial ve también los ocultos y puede moderar.
create policy "sala_comments: official read all"
  on sala_comments for select
  to authenticated
  using (exists (
    select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official = true
  ));

create policy "sala_comments: official moderate"
  on sala_comments for update
  to authenticated
  using (exists (
    select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official = true
  ));

-- Reportar: función security definer, solo suma 1 al contador (no deja editar nada más).
create or replace function sala_report_comment(p_comment_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update sala_comments set reported_count = reported_count + 1 where id = p_comment_id;
$$;
revoke all on function sala_report_comment(uuid) from public;
grant execute on function sala_report_comment(uuid) to authenticated;

-- ── Boletín ──────────────────────────────────────────────────────────────────
-- Sin políticas para anon/authenticated: solo el service role (API) lee y escribe.
create table if not exists sala_newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) between 5 and 200),
  name text,
  unsubscribe_token text not null unique default replace(gen_random_uuid()::text, '-', ''),
  source text not null default 'web',
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

alter table sala_newsletter_subscribers enable row level security;
