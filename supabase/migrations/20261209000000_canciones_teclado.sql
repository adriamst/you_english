-- Canciones con teclado (catálogo curado + resultados).
-- Ejecutar DESPUÉS de 20261206000000_permisos.sql (necesita public.perfiles).
-- Es idempotente.

create table if not exists public.canciones (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(titulo) between 1 and 120),
  artista text not null check (char_length(artista) between 1 and 120),
  youtube_id text not null check (char_length(youtube_id) between 6 and 32),
  idioma text not null default 'en' check (char_length(idioma) between 2 and 8),
  letra jsonb not null,
  activa boolean not null default true,
  creado_en timestamptz not null default now()
);

create index if not exists canciones_activas_idx
  on public.canciones (activa, creado_en desc);

create table if not exists public.resultados_cancion (
  id uuid primary key default gen_random_uuid(),
  id_perfil uuid not null references public.perfiles (id) on delete cascade,
  id_cancion uuid not null references public.canciones (id) on delete cascade,
  dificultad text not null check (
    dificultad in ('principiante', 'intermedio', 'avanzado', 'experto')
  ),
  puntuacion integer not null default 0,
  aciertos integer not null default 0 check (aciertos >= 0),
  fallos integer not null default 0 check (fallos >= 0),
  completada boolean not null default false,
  creado_en timestamptz not null default now()
);

create index if not exists resultados_cancion_perfil_idx
  on public.resultados_cancion (id_perfil, creado_en desc);

create index if not exists resultados_cancion_cancion_idx
  on public.resultados_cancion (id_cancion);

alter table public.canciones enable row level security;
alter table public.resultados_cancion enable row level security;

drop policy if exists "canciones_leer_activas" on public.canciones;
create policy "canciones_leer_activas"
  on public.canciones for select
  to authenticated
  using (activa = true);

drop policy if exists "resultados_cancion_dueno" on public.resultados_cancion;
create policy "resultados_cancion_dueno"
  on public.resultados_cancion for all
  to authenticated
  using (id_perfil = (select auth.uid()))
  with check (id_perfil = (select auth.uid()));

-- Seed demo: Twinkle Twinkle (letra timed aproximada; YouTube se puede cambiar).
insert into public.canciones (
  id,
  titulo,
  artista,
  youtube_id,
  idioma,
  letra,
  activa
)
values (
  'a1111111-1111-4111-8111-111111111111',
  'Twinkle Twinkle Little Star',
  'Traditional',
  'yCjJyiqpAuU',
  'en',
  $json$
  {
    "lineas": [
      {
        "t": 8.0,
        "texto": "Twinkle twinkle little star",
        "palabras": [
          { "t": 8.0, "texto": "Twinkle" },
          { "t": 8.8, "texto": "twinkle" },
          { "t": 9.6, "texto": "little" },
          { "t": 10.4, "texto": "star" }
        ]
      },
      {
        "t": 12.0,
        "texto": "How I wonder what you are",
        "palabras": [
          { "t": 12.0, "texto": "How" },
          { "t": 12.5, "texto": "I" },
          { "t": 12.9, "texto": "wonder" },
          { "t": 13.7, "texto": "what" },
          { "t": 14.3, "texto": "you" },
          { "t": 14.8, "texto": "are" }
        ]
      },
      {
        "t": 16.0,
        "texto": "Up above the world so high",
        "palabras": [
          { "t": 16.0, "texto": "Up" },
          { "t": 16.5, "texto": "above" },
          { "t": 17.2, "texto": "the" },
          { "t": 17.6, "texto": "world" },
          { "t": 18.3, "texto": "so" },
          { "t": 18.7, "texto": "high" }
        ]
      },
      {
        "t": 20.0,
        "texto": "Like a diamond in the sky",
        "palabras": [
          { "t": 20.0, "texto": "Like" },
          { "t": 20.5, "texto": "a" },
          { "t": 20.8, "texto": "diamond" },
          { "t": 21.7, "texto": "in" },
          { "t": 22.1, "texto": "the" },
          { "t": 22.5, "texto": "sky" }
        ]
      },
      {
        "t": 24.0,
        "texto": "Twinkle twinkle little star",
        "palabras": [
          { "t": 24.0, "texto": "Twinkle" },
          { "t": 24.8, "texto": "twinkle" },
          { "t": 25.6, "texto": "little" },
          { "t": 26.4, "texto": "star" }
        ]
      },
      {
        "t": 28.0,
        "texto": "How I wonder what you are",
        "palabras": [
          { "t": 28.0, "texto": "How" },
          { "t": 28.5, "texto": "I" },
          { "t": 28.9, "texto": "wonder" },
          { "t": 29.7, "texto": "what" },
          { "t": 30.3, "texto": "you" },
          { "t": 30.8, "texto": "are" }
        ]
      }
    ]
  }
  $json$::jsonb,
  true
)
on conflict (id) do update set
  titulo = excluded.titulo,
  artista = excluded.artista,
  youtube_id = excluded.youtube_id,
  idioma = excluded.idioma,
  letra = excluded.letra,
  activa = excluded.activa;
