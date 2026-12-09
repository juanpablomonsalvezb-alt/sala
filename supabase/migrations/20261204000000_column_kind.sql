-- Distingue los dos formatos de columna de Nebbuler:
--   analisis → noticias y análisis del ecosistema (lo publicado hasta hoy)
--   opinion  → columna de opinión personal del fundador
-- Las ediciones de la Revista quedan siempre como 'analisis' (no aplica).
alter table sala_posts
  add column if not exists column_kind text not null default 'analisis'
  check (column_kind in ('analisis', 'opinion'));
