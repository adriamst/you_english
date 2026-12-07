-- Permisos por usuario para you_english.
-- Ejecutar en el SQL Editor del proyecto Supabase de you_english (jdntbxxvqjtugtyxsqbg).
-- Es idempotente: se puede volver a ejecutar sin romper nada.

-- 1) Perfiles (id = auth.users.id) ------------------------------------------

create table if not exists public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  creado_en timestamptz not null default now()
);

alter table public.perfiles enable row level security;

drop policy if exists "perfiles_leer_propio" on public.perfiles;
create policy "perfiles_leer_propio"
  on public.perfiles for select
  to authenticated
  using (id = (select auth.uid()));

-- Crea el perfil cuando alguien se registra.
create or replace function public.crear_perfil_al_registrarse()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

-- SECURITY DEFINER en `public` sería invocable por la API de datos:
-- se quita el permiso de ejecución a los roles expuestos. El trigger
-- sigue funcionando (el permiso se comprueba al crearlo, no al dispararlo).
revoke execute on function public.crear_perfil_al_registrarse()
  from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.crear_perfil_al_registrarse();

-- Perfiles de usuarios que ya existían antes del trigger.
insert into public.perfiles (id, email)
select u.id, u.email
from auth.users u
on conflict (id) do nothing;

-- 2) Catálogo de permisos -----------------------------------------------------

create table if not exists public.permisos (
  codigo text primary key,
  descripcion text not null
);

alter table public.permisos enable row level security;

drop policy if exists "permisos_leer_catalogo" on public.permisos;
create policy "permisos_leer_catalogo"
  on public.permisos for select
  to authenticated
  using (true);

insert into public.permisos (codigo, descripcion) values
  ('configuraciones.ver', 'Ver la pantalla de configuraciones'),
  ('permisos.gestionar', 'Dar y quitar permisos a otros usuarios')
on conflict (codigo) do update set descripcion = excluded.descripcion;

-- 3) Permisos asignados a cada usuario ----------------------------------------

create table if not exists public.perfil_permisos (
  id_perfil uuid not null references public.perfiles (id) on delete cascade,
  codigo_permiso text not null references public.permisos (codigo) on delete cascade,
  asignado_en timestamptz not null default now(),
  primary key (id_perfil, codigo_permiso)
);

create index if not exists perfil_permisos_codigo_idx
  on public.perfil_permisos (codigo_permiso);

alter table public.perfil_permisos enable row level security;

-- Cada usuario solo puede LEER sus propios permisos.
-- Escribir solo se hace desde el backend (service role), que se salta RLS.
drop policy if exists "perfil_permisos_leer_propios" on public.perfil_permisos;
create policy "perfil_permisos_leer_propios"
  on public.perfil_permisos for select
  to authenticated
  using (id_perfil = (select auth.uid()));

-- 4) Primer administrador (ejecutar UNA vez, cambiando el correo) -------------
-- Sin esto nadie puede entrar a gestionar permisos.
--
-- insert into public.perfil_permisos (id_perfil, codigo_permiso)
-- select p.id, c.codigo
-- from public.perfiles p
-- cross join (values ('configuraciones.ver'), ('permisos.gestionar')) as c (codigo)
-- where p.email = 'TU_CORREO@ejemplo.com'
-- on conflict do nothing;
