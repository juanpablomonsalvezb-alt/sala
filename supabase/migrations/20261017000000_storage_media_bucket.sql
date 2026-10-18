-- Bucket propio para adjuntos de publicaciones (portadas, imágenes, PDFs, documentos).
-- Reemplaza UploadThing: el token externo se vencía y rompía las subidas en producción.
--
-- Las escrituras reales las hace /api/upload con la service role key (salta RLS),
-- pero dejamos políticas sanas por si alguna vez se sube desde el cliente.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  16777216, -- 16 MB, el límite más alto que acepta el editor (documentos)
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Lectura pública: el bucket es público, pero la política explícita evita sorpresas
-- si alguien activa RLS estricto más adelante.
drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read"
  on storage.objects for select
  using (bucket_id = 'media');

-- Cada creador escribe solo dentro de su propia carpeta: media/{auth.uid()}/...
drop policy if exists "media_owner_insert" on storage.objects;
create policy "media_owner_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "media_owner_update" on storage.objects;
create policy "media_owner_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "media_owner_delete" on storage.objects;
create policy "media_owner_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
