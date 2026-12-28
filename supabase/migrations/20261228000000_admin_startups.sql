-- Admin de "Startups que seguimos". Aplicada el 2026-12-27 desde el editor SQL.

-- 1. Administrador = superadmin o cuenta oficial (hoy son cuentas distintas).
create or replace function public.sala_es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from sala_profiles where id = auth.uid() and is_superadmin)
      or exists (select 1 from sala_creators where user_id = auth.uid() and is_official);
$$;

-- 2. Rutas internas de verdad ("//otro-sitio.com" hoy pasaría) y colores como objeto.
alter table sala_startups_seguidas
  drop constraint if exists sala_startups_rutas,
  add constraint sala_startups_rutas check (
    (ficha_path is null or ficha_path ~ '^/[^/\\]') and
    (historia_path is null or historia_path ~ '^/[^/\\]')),
  drop constraint if exists sala_startups_colores,
  add constraint sala_startups_colores check (jsonb_typeof(colores) = 'object');

-- 3. No se muestra sin nombre, descripción y enlace. Mantiene "última edición".
create or replace function public.sala_startups_validar() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if new.visible and not (
    btrim(new.nombre) <> '' and btrim(new.descripcion) <> '' and (
      new.sitio_url is not null or new.ficha_path is not null or new.historia_path is not null
      or exists (select 1 from sala_semillero s
                 where s.id = new.semillero_id and s.is_active and s.slug is not null)))
  then
    -- Si se borra la ficha del Semillero, la tarjeta se oculta en vez de impedir el borrado.
    if tg_op = 'UPDATE' and old.semillero_id is not null and new.semillero_id is null then
      new.visible := false;
    else
      raise exception 'Para mostrarla faltan nombre, descripción o un enlace válido'
        using errcode = 'check_violation';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists sala_startups_validar_trg on sala_startups_seguidas;
create trigger sala_startups_validar_trg before insert or update on sala_startups_seguidas
  for each row execute function public.sala_startups_validar();

-- 4. Nombre, país y sitio: lo que cambie en el Semillero se copia a la tarjeta.
create or replace function public.sala_startups_sincronizar() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  w text := case when new.website_url ~ '^https://' then new.website_url end;
begin
  update sala_startups_seguidas t
     set nombre = new.name,
         pais = new.country_name,
         sitio_url = w,
         visible = t.visible and (w is not null or t.ficha_path is not null
                                  or t.historia_path is not null or new.is_active)
   where t.semillero_id = new.id;
  return new;
end;
$$;
drop trigger if exists sala_startups_sincronizar_trg on sala_semillero;
create trigger sala_startups_sincronizar_trg
  after update of name, country_name, website_url, is_active on sala_semillero
  for each row execute function public.sala_startups_sincronizar();

-- 5. Solo administradores leen ocultas, crean y editan. Nadie borra desde la app.
drop policy if exists "sala_startups_seguidas: official all" on sala_startups_seguidas;
drop policy if exists "sala_startups_seguidas: admin select" on sala_startups_seguidas;
create policy "sala_startups_seguidas: admin select" on sala_startups_seguidas
  for select to authenticated using (public.sala_es_admin());
drop policy if exists "sala_startups_seguidas: admin insert" on sala_startups_seguidas;
create policy "sala_startups_seguidas: admin insert" on sala_startups_seguidas
  for insert to authenticated with check (public.sala_es_admin());
drop policy if exists "sala_startups_seguidas: admin update" on sala_startups_seguidas;
create policy "sala_startups_seguidas: admin update" on sala_startups_seguidas
  for update to authenticated using (public.sala_es_admin()) with check (public.sala_es_admin());
revoke delete on sala_startups_seguidas from anon, authenticated, service_role;

drop policy if exists "sala_semillero: admin update" on sala_semillero;
create policy "sala_semillero: admin update" on sala_semillero
  for update to authenticated using (public.sala_es_admin()) with check (public.sala_es_admin());
drop policy if exists "sala_semillero: admin select" on sala_semillero;
create policy "sala_semillero: admin select" on sala_semillero
  for select to authenticated using (public.sala_es_admin());

-- 6. Imágenes: bucket propio. Lectura pública, escritura solo de administradores, sin SVG.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('startups', 'startups', true, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "startups_admin_write" on storage.objects;
create policy "startups_admin_write" on storage.objects
  for all to authenticated
  using (bucket_id = 'startups' and public.sala_es_admin())
  with check (bucket_id = 'startups' and public.sala_es_admin());
