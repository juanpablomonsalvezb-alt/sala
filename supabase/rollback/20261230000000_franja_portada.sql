-- Deshace 20261230000000. Solo se pierde qué especial está en la franja, no los artículos.
-- Antes: volver a la versión anterior del sitio.
begin;
drop trigger if exists sala_portada_seguir_post on sala_posts;
drop function if exists public.sala_portada_seguir_post();
drop function if exists public.sala_portada_definir(uuid, boolean, uuid);
drop table if exists sala_portada_pendiente;
drop table if exists sala_portada_especial;
commit;
