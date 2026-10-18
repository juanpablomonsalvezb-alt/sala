-- Añade soporte para distinguir columnas regulares de ediciones de la Revista semanal,
-- y un campo de portada opcional (imagen diseñada en Canva, pegada como URL).
alter table sala_posts
  add column post_type text not null default 'post' check (post_type in ('post', 'revista')),
  add column cover_image_url text;
