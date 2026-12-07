-- Tarjetas con foto: cada tarjeta tiene foto, nombre y un significado/comentario.
-- Ejecutar DESPUÉS de 20261206010000_tarjetas_anki.sql. Es idempotente.

-- 1) Renombrar columnas (solo si todavía tienen el nombre antiguo).
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'tarjetas' and column_name = 'frente'
  ) then
    alter table public.tarjetas rename column frente to nombre;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'tarjetas' and column_name = 'reverso'
  ) then
    alter table public.tarjetas rename column reverso to significado;
  end if;
end $$;

-- 2) El significado/comentario ahora es opcional.
alter table public.tarjetas alter column significado drop not null;

-- 3) Ruta de la foto: ruta dentro del bucket privado "tarjetas"
--    ("<id_usuario>/<uuid>.jpg", la crea el backend) o, en los temas de ejemplo, una ruta
--    estática del frontend que empieza por "/" (p. ej. "/ejemplos/hogar/cama.svg").
alter table public.tarjetas add column if not exists imagen_ruta text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'tarjetas_imagen_ruta_largo'
  ) then
    alter table public.tarjetas
      add constraint tarjetas_imagen_ruta_largo
      check (imagen_ruta is null or char_length(imagen_ruta) between 1 and 300);
  end if;
end $$;

-- 4) Bucket privado para las fotos (máx. 2 MB, solo imágenes web).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tarjetas',
  'tarjetas',
  false,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 5) Sin políticas en storage.objects a propósito: el bucket es privado y solo
--    el backend (service role) sube, firma URLs y borra. Los usuarios no tocan
--    Storage directamente, así que el acceso desde el navegador queda cerrado.
