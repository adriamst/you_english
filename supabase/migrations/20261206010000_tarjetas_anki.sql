-- Tarjetas tipo Anki (mazos + tarjetas con repetición espaciada).
-- Ejecutar DESPUÉS de 20261206000000_permisos.sql (necesita public.perfiles).
-- Es idempotente.

create table if not exists public.mazos (
  id uuid primary key default gen_random_uuid(),
  id_perfil uuid not null references public.perfiles (id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 80),
  descripcion text check (descripcion is null or char_length(descripcion) <= 300),
  creado_en timestamptz not null default now()
);

-- Índice de la FK y de la columna usada por RLS.
create index if not exists mazos_id_perfil_idx on public.mazos (id_perfil);

create table if not exists public.tarjetas (
  id uuid primary key default gen_random_uuid(),
  id_mazo uuid not null references public.mazos (id) on delete cascade,
  frente text not null check (char_length(frente) between 1 and 1000),
  reverso text not null check (char_length(reverso) between 1 and 1000),
  -- Estado de repetición espaciada (estilo SM-2)
  facilidad numeric(4, 2) not null default 2.5,
  intervalo_dias integer not null default 0,
  repeticiones integer not null default 0,
  proxima_revision timestamptz not null default now(),
  creado_en timestamptz not null default now()
);

-- Cubre la FK y la consulta "tarjetas pendientes de un mazo".
create index if not exists tarjetas_mazo_revision_idx
  on public.tarjetas (id_mazo, proxima_revision);

alter table public.mazos enable row level security;
alter table public.tarjetas enable row level security;

-- Cada usuario solo ve y modifica lo suyo.
-- (El backend usa service role y además filtra por dueño en cada consulta.)
-- UPDATE necesita USING y WITH CHECK para que no se pueda reasignar el dueño.
drop policy if exists "mazos_dueno" on public.mazos;
create policy "mazos_dueno"
  on public.mazos for all
  to authenticated
  using (id_perfil = (select auth.uid()))
  with check (id_perfil = (select auth.uid()));

drop policy if exists "tarjetas_dueno" on public.tarjetas;
create policy "tarjetas_dueno"
  on public.tarjetas for all
  to authenticated
  using (
    exists (
      select 1 from public.mazos m
      where m.id = tarjetas.id_mazo
        and m.id_perfil = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.mazos m
      where m.id = tarjetas.id_mazo
        and m.id_perfil = (select auth.uid())
    )
  );
