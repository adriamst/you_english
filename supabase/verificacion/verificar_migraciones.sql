-- Verifica que las migraciones de you_english quedaron aplicadas.
--
-- Es UNA sola consulta de solo lectura: no modifica nada.
--   * En el SQL Editor de Supabase: pégala y ejecútala. Revisa la columna `ok`.
--   * En el CI: la ejecuta scripts/migraciones/verificar-migraciones.sh y falla si hay algún `false`.
--
-- Resultado: una fila por comprobación (verificacion, ok, detalle).

with
tablas_esperadas (nombre) as (
  values ('perfiles'), ('permisos'), ('perfil_permisos'), ('mazos'), ('tarjetas')
),
indices_esperados (nombre) as (
  values ('perfil_permisos_codigo_idx'), ('mazos_id_perfil_idx'), ('tarjetas_mazo_revision_idx')
),
politicas_esperadas (tabla, nombre) as (
  values
    ('perfiles', 'perfiles_leer_propio'),
    ('permisos', 'permisos_leer_catalogo'),
    ('perfil_permisos', 'perfil_permisos_leer_propios'),
    ('mazos', 'mazos_dueno'),
    ('tarjetas', 'tarjetas_dueno')
),
columnas_esperadas (columna) as (
  values ('nombre'), ('significado'), ('imagen_ruta'), ('facilidad'),
         ('intervalo_dias'), ('repeticiones'), ('proxima_revision')
),
comprobaciones (orden, verificacion, ok, detalle) as (

  -- 20261206000000_permisos.sql y 20261206010000_tarjetas_anki.sql
  select 10, 'tabla public.' || t.nombre,
         to_regclass('public.' || t.nombre) is not null,
         'debe existir'
  from tablas_esperadas t

  union all
  select 20, 'RLS activo en public.' || t.nombre,
         coalesce((select c.relrowsecurity from pg_class c
                   where c.oid = to_regclass('public.' || t.nombre)), false),
         'toda tabla de public debe tener RLS'
  from tablas_esperadas t

  union all
  select 30, 'política ' || p.nombre || ' en public.' || p.tabla,
         exists (select 1 from pg_policies pp
                 where pp.schemaname = 'public' and pp.tablename = p.tabla
                   and pp.policyname = p.nombre),
         'debe existir'
  from politicas_esperadas p

  union all
  select 40, 'índice ' || i.nombre,
         exists (select 1 from pg_indexes ix
                 where ix.schemaname = 'public' and ix.indexname = i.nombre),
         'debe existir'
  from indices_esperados i

  union all
  select 50, 'trigger on_auth_user_created en auth.users',
         exists (select 1 from pg_trigger tg
                 where tg.tgname = 'on_auth_user_created'
                   and tg.tgrelid = to_regclass('auth.users')
                   and not tg.tgisinternal),
         'crea el perfil al registrarse'

  union all
  select 60, 'crear_perfil_al_registrarse no ejecutable por anon/authenticated',
         case when to_regprocedure('public.crear_perfil_al_registrarse()') is null then false
              else not has_function_privilege('anon', 'public.crear_perfil_al_registrarse()', 'execute')
               and not has_function_privilege('authenticated', 'public.crear_perfil_al_registrarse()', 'execute')
         end,
         'SECURITY DEFINER no debe ser invocable desde la API de datos'

  union all
  select 70, 'permiso ' || c.codigo || ' en el catálogo',
         exists (select 1 from public.permisos pe where pe.codigo = c.codigo),
         'semilla del catálogo'
  from (values ('configuraciones.ver'), ('permisos.gestionar')) as c (codigo)

  -- 20261206020000_tarjetas_con_foto.sql
  union all
  select 80, 'columna public.tarjetas.' || cc.columna,
         exists (select 1 from information_schema.columns ic
                 where ic.table_schema = 'public' and ic.table_name = 'tarjetas'
                   and ic.column_name = cc.columna),
         'debe existir'
  from columnas_esperadas cc

  union all
  select 81, 'columnas antiguas frente/reverso ya no existen',
         not exists (select 1 from information_schema.columns ic
                     where ic.table_schema = 'public' and ic.table_name = 'tarjetas'
                       and ic.column_name in ('frente', 'reverso')),
         'se renombraron a nombre/significado'

  union all
  select 82, 'tarjetas.significado admite null',
         coalesce((select ic.is_nullable = 'YES' from information_schema.columns ic
                   where ic.table_schema = 'public' and ic.table_name = 'tarjetas'
                     and ic.column_name = 'significado'), false),
         'el significado es opcional'

  union all
  select 83, 'check tarjetas_imagen_ruta_largo',
         exists (select 1 from pg_constraint co where co.conname = 'tarjetas_imagen_ruta_largo'),
         'imagen_ruta entre 1 y 300 caracteres'

  union all
  select 90, 'bucket tarjetas existe',
         exists (select 1 from storage.buckets b where b.id = 'tarjetas'),
         'bucket de fotos'

  union all
  select 91, 'bucket tarjetas es privado',
         coalesce((select not b.public from storage.buckets b where b.id = 'tarjetas'), false),
         'las fotos solo se sirven con URL firmada'

  union all
  select 92, 'bucket tarjetas: límite 2 MB y solo jpeg/png/webp',
         coalesce((select b.file_size_limit = 2097152
                          and b.allowed_mime_types @> array['image/jpeg', 'image/png', 'image/webp']
                          and b.allowed_mime_types <@ array['image/jpeg', 'image/png', 'image/webp']
                   from storage.buckets b where b.id = 'tarjetas'), false),
         'límite y tipos permitidos'

  union all
  select 93, 'sin políticas de storage.objects para el bucket tarjetas',
         not exists (select 1 from pg_policies pp
                     where pp.schemaname = 'storage' and pp.tablename = 'objects'
                       and (coalesce(pp.qual, '') ilike '%tarjetas%'
                            or coalesce(pp.with_check, '') ilike '%tarjetas%')),
         'solo el backend (service role) toca Storage'
)
select verificacion, ok, detalle
from comprobaciones
order by orden, verificacion;
