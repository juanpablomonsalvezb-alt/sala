-- La Revista deja de ser solo HTML: cada edición es un PDF diseñado de alta
-- calidad que se sube al dashboard y se lee incrustado en la página.
--
-- El PDF NO va al bucket público: una edición de pago quedaría accesible con
-- solo tener el link, saltándose el paywall. Va a un bucket privado y la
-- página genera una URL firmada y de vida corta solo para quien tiene acceso.

alter table sala_posts
  add column if not exists revista_pdf_path text,
  add column if not exists revista_pdf_name text,
  add column if not exists revista_pdf_size bigint;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('revistas', 'revistas', false, 52428800, array['application/pdf'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Nadie lee este bucket con la anon key: solo el servidor, con service role,
-- que es quien firma la URL después de validar la suscripción.
drop policy if exists "revistas_owner_insert" on storage.objects;
create policy "revistas_owner_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'revistas'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "revistas_owner_delete" on storage.objects;
create policy "revistas_owner_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'revistas'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
