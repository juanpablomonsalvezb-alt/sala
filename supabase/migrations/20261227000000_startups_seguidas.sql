-- "Startups que seguimos de cerca" (portada). Solo agrega: no toca tablas existentes.

create table if not exists sala_startups_seguidas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,60}$'),
  semillero_id uuid references sala_semillero(id) on delete set null,
  orden int not null default 0,
  visible boolean not null default true,
  nombre text not null check (char_length(nombre) between 1 and 80),
  pais text not null,
  sector text not null,
  descripcion text not null check (char_length(descripcion) <= 200),
  dato_destacado text not null check (char_length(dato_destacado) <= 80),
  logo_url text,          -- si es null se usa el de sala_semillero
  preview_url text,
  sitio_url text check (sitio_url is null or sitio_url ~ '^https://'),
  ficha_path text check (ficha_path is null or ficha_path ~ '^/'),       -- si es null se deriva del Semillero
  historia_path text check (historia_path is null or historia_path ~ '^/'),
  figura text not null check (figura in ('archinode', 'barkley', 'inspectars', 'spot')),
  colores jsonb not null,
  updated_at timestamptz not null default now()
);

alter table sala_startups_seguidas enable row level security;

drop policy if exists "sala_startups_seguidas: select visible" on sala_startups_seguidas;
create policy "sala_startups_seguidas: select visible"
  on sala_startups_seguidas for select
  to anon, authenticated
  using (visible = true);

drop policy if exists "sala_startups_seguidas: official all" on sala_startups_seguidas;
create policy "sala_startups_seguidas: official all"
  on sala_startups_seguidas for all
  to authenticated
  using (exists (select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official = true))
  with check (exists (select 1 from sala_creators c where c.user_id = auth.uid() and c.is_official = true));

insert into sala_startups_seguidas
  (slug, semillero_id, orden, nombre, pais, sector, descripcion, dato_destacado, sitio_url, figura, colores)
values
  ('archinode', null, 1,
   'Archinode', 'México', 'IA y arquitectura',
   'Un arquitecto y un informático crearon una plataforma que genera renders en el navegador.',
   'Más de 1.000 registros declarados', 'https://www.archinode.studio/', 'archinode',
   '{"a":"#FFF1DC","b":"#7F9CBB","k":"#FFA02E","g":"#3E5A7A","pestana":"#EFEAE1","boton":"#E8521A","borde":"#5A5650"}'),
  ('barkley', (select id from sala_semillero where slug = 'barkley'), 2,
   'Barkley', 'Chile', 'Educación',
   'Colegio 100 % asincrónico e inclusivo, de 1.º básico a 4.º medio.',
   'Ya en operación', 'https://www.barkleyinstituto.cl/', 'barkley',
   '{"a":"#FFC24B","b":"#8B45F5","k":"#22D3EE","g":"#5A23B0","pestana":"#FFC24B","boton":"#FFC24B","borde":"#5C4A86"}'),
  ('inspectars', (select id from sala_semillero where slug = 'inspectars'), 3,
   'Inspectars', 'Chile', 'Inmobiliario',
   'Digitaliza las inspecciones de propiedades.',
   'Con su primer prototipo', null, 'inspectars',
   '{"a":"#FFF0B8","b":"#D9A514","k":"#FFFFFF","g":"#77560C","pestana":"#F2C230","boton":"#F2C230","borde":"#6B5A22"}'),
  ('spot', (select id from sala_semillero where slug = 'https-spotarg-app'), 4,
   'Spot', 'Argentina', 'Eventos',
   'Reúne en un solo lugar la experiencia de los eventos: descubrirlos, comprar la entrada y conectar con otros asistentes.',
   'En pruebas privadas', 'https://spotarg.app', 'spot',
   '{"a":"#C9D8FF","b":"#3566FF","k":"#FF7A45","g":"#1C3FB8","pestana":"#8FAEFF","boton":"#8FAEFF","borde":"#3A4F8F"}')
on conflict (slug) do nothing;
