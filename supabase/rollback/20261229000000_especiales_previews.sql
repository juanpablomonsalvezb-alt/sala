-- Deshace 20261229000000. Borra enlaces, datos de imágenes y referencias internas de especiales.
-- Antes: despublicar o borrar los especiales. Las imágenes del bucket "especiales" se borran desde Storage.
begin;
drop trigger if exists sala_post_efectos on sala_posts;
drop trigger if exists sala_especial_validar on sala_posts;
drop function if exists public.sala_post_efectos();
drop function if exists public.sala_especial_validar();
drop policy if exists "sala_post_sources: select public" on sala_post_sources;
create policy "sala_post_sources: select public" on sala_post_sources for select using (true);
drop policy if exists "sala_post_mentions: select public" on sala_post_mentions;
create policy "sala_post_mentions: select public" on sala_post_mentions for select using (true);
drop function if exists public.sala_post_publicado(uuid);
drop table if exists sala_post_source_notes;
drop table if exists sala_preview_links;
drop table if exists sala_post_assets;
alter table sala_post_sources drop column if exists consulted_at, drop column if exists is_public, drop column if exists is_own;
alter table sala_posts drop constraint if exists sala_posts_special_content;
alter table sala_posts drop column if exists article_format, drop column if exists special_content,
  drop column if exists special_startup_id, drop column if exists replace_historia;
drop policy if exists "especiales_admin" on storage.objects;
commit;
