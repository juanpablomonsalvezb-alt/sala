-- Franja "Especial Nebbuler" de la portada. Requiere 20261229000000_especiales_previews.
-- No toca sala_posts ni activa nada. Reversión: supabase/rollback/

-- 1. Selección pública: una sola fila posible, por eso nunca puede haber dos activos.
create table if not exists sala_portada_especial (
  unica boolean primary key default true check (unica),
  post_id uuid references sala_posts(id) on delete set null,
  updated_at timestamptz not null default now()
);
insert into sala_portada_especial (unica) values (true) on conflict do nothing;

-- 2. Intención guardada en un borrador, con el reemplazo que se autorizó.
create table if not exists sala_portada_pendiente (
  post_id uuid primary key references sala_posts(id) on delete cascade,
  reemplaza uuid references sala_posts(id) on delete set null,
  requiere_confirmacion boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. El público no lee estas tablas; la administración solo lee. Se escribe con la función.
alter table sala_portada_especial enable row level security;
alter table sala_portada_pendiente enable row level security;
revoke all on sala_portada_especial, sala_portada_pendiente from anon, authenticated;
grant select on sala_portada_especial, sala_portada_pendiente to authenticated;
drop policy if exists "sala_portada_especial: admin select" on sala_portada_especial;
create policy "sala_portada_especial: admin select" on sala_portada_especial
  for select to authenticated using (public.sala_es_admin());
drop policy if exists "sala_portada_pendiente: admin select" on sala_portada_pendiente;
create policy "sala_portada_pendiente: admin select" on sala_portada_pendiente
  for select to authenticated using (public.sala_es_admin());

-- 4. Encender o apagar. p_esperado = especial que el editor vio en portada (null = ninguno).
create or replace function public.sala_portada_definir(p_post uuid, p_activar boolean, p_esperado uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  actual uuid;
  post record;
begin
  -- Bloquea la fila única: dos editores a la vez pasan de uno en uno.
  select post_id into actual from sala_portada_especial where unica for update;

  select p.article_format, p.published_at into post
    from sala_posts p join sala_creators c on c.id = p.creator_id
   where p.id = p_post and c.user_id = auth.uid() and c.is_official;
  if not found then
    raise exception 'No tienes permiso para cambiar la portada' using errcode = '42501';
  end if;

  if p_activar is not true then
    delete from sala_portada_pendiente where post_id = p_post;
    update sala_portada_especial set post_id = null, updated_at = now() where post_id = p_post;
    return jsonb_build_object('estado', 'apagado');
  end if;

  if post.article_format <> 'special' then
    raise exception 'Solo un Especial Nebbuler puede ir en la franja' using errcode = 'check_violation';
  end if;

  if post.published_at is null or post.published_at > now() + interval '5 minutes' then
    insert into sala_portada_pendiente (post_id, reemplaza) values (p_post, p_esperado)
      on conflict (post_id) do update set reemplaza = excluded.reemplaza, requiere_confirmacion = false;
    return jsonb_build_object('estado', 'pendiente');
  end if;

  if actual is not null and actual <> p_post and actual is distinct from p_esperado then
    return jsonb_build_object('estado', 'conflicto', 'actual_id', actual,
      'actual_titulo', (select title from sala_posts where id = actual));
  end if;

  update sala_portada_especial set post_id = p_post, updated_at = now() where unica;
  delete from sala_portada_pendiente where post_id = p_post;
  return jsonb_build_object('estado', 'activo');
end $$;
revoke all on function public.sala_portada_definir(uuid, boolean, uuid) from public, anon;
grant execute on function public.sala_portada_definir(uuid, boolean, uuid) to authenticated;

-- 5. Publicar aplica la intención; despublicar o dejar de ser especial la limpia.
--    Eliminar lo resuelven las claves foráneas.
create or replace function public.sala_portada_seguir_post() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  actual uuid;
  pendiente sala_portada_pendiente;
  era_publico boolean := false;
begin
  if tg_op = 'UPDATE' then era_publico := old.published_at is not null; end if;
  select post_id into actual from sala_portada_especial where unica for update;

  if new.article_format <> 'special' or (era_publico and new.published_at is null) then
    delete from sala_portada_pendiente where post_id = new.id;
    update sala_portada_especial set post_id = null, updated_at = now() where post_id = new.id;
  elsif not era_publico and new.published_at <= now() + interval '5 minutes' then
    select * into pendiente from sala_portada_pendiente where post_id = new.id;
    if found then
      if actual is null or actual = pendiente.reemplaza then
        update sala_portada_especial set post_id = new.id, updated_at = now() where unica;
        delete from sala_portada_pendiente where post_id = new.id;
      else
        update sala_portada_pendiente set requiere_confirmacion = true where post_id = new.id;
      end if;
    end if;
  end if;
  return new;
end $$;
revoke all on function public.sala_portada_seguir_post() from public, anon, authenticated;
drop trigger if exists sala_portada_seguir_post on sala_posts;
create trigger sala_portada_seguir_post after update of published_at, article_format on sala_posts
  for each row execute function public.sala_portada_seguir_post();
