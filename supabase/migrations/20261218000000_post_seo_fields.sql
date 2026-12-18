-- Campos simples de clasificación/SEO para columnas (sala_posts), pensados
-- para alimentar meta description real y mostrar detalle al publicar.
-- No incluye país: no aplica a columnas (sí a rondas del Radar).
alter table sala_posts
  add column if not exists category text,
  add column if not exists sector text,
  add column if not exists tags text[] not null default '{}',
  add column if not exists meta_description text;
