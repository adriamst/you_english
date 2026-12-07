#!/usr/bin/env bash
# Verifica las migraciones de supabase/migrations contra un Postgres DESECHABLE.
#
#   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres \
#     bash scripts/migraciones/verificar-migraciones.sh
#
# ⚠️ Carga un Supabase simulado (supabase/ci/supabase_minimo.sql): úsalo SOLO con una
#    base de pruebas vacía (CI o contenedor local), nunca con tu proyecto real.
#    Para comprobar el proyecto real pega supabase/verificacion/verificar_migraciones.sql
#    en el SQL Editor de Supabase.
#
# Pasos:
#   1. Valida los nombres de las migraciones (formato y orden único).
#   2. Prepara el Supabase mínimo.
#   3. Aplica las migraciones anteriores a la de fotos, mete datos antiguos y aplica el resto
#      (comprueba que no se pierden datos al renombrar columnas).
#   4. Vuelve a aplicar TODAS (deben ser idempotentes).
#   5. Ejecuta la verificación del esquema (falla si alguna fila tiene ok = false).
#   6. Ejecuta las pruebas de RLS.

set -euo pipefail

: "${DATABASE_URL:?Define DATABASE_URL con la conexión a un Postgres de pruebas}"

raiz="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
carpeta_migraciones="$raiz/supabase/migrations"
carpeta_ci="$raiz/supabase/ci"
verificacion="$raiz/supabase/verificacion/verificar_migraciones.sql"

# Versión de la migración que renombra frente/reverso: se prueba con datos previos.
version_con_foto="20261206020000"

psql_sql() {
  psql "$DATABASE_URL" -X -q -v ON_ERROR_STOP=1 "$@"
}

titulo() {
  printf '\n==> %s\n' "$1"
}

# --- 1) Nombres de las migraciones ------------------------------------------------
titulo "1/6 Validando nombres de migraciones"
shopt -s nullglob
migraciones=("$carpeta_migraciones"/*.sql)
if [ "${#migraciones[@]}" -eq 0 ]; then
  echo "ERROR: no hay migraciones en $carpeta_migraciones" >&2
  exit 1
fi

versiones_vistas=""
for archivo in "${migraciones[@]}"; do
  nombre="$(basename "$archivo")"
  if ! [[ "$nombre" =~ ^([0-9]{14})_[a-z0-9_]+\.sql$ ]]; then
    echo "ERROR: nombre inválido '$nombre' (esperado: AAAAMMDDHHMMSS_descripcion_en_minusculas.sql)" >&2
    exit 1
  fi
  version="${BASH_REMATCH[1]}"
  if [[ " $versiones_vistas " == *" $version "* ]]; then
    echo "ERROR: versión repetida $version en '$nombre'" >&2
    exit 1
  fi
  versiones_vistas="$versiones_vistas $version"
  echo "  ok  $nombre"
done

# --- 2) Supabase mínimo --------------------------------------------------------------
titulo "2/6 Preparando Supabase mínimo"
psql_sql -f "$carpeta_ci/supabase_minimo.sql"

# --- 3) Aplicación escalonada con datos previos -----------------------------------
titulo "3/6 Aplicando migraciones (con datos antiguos antes de la migración de fotos)"
datos_previos_cargados=0
for archivo in "${migraciones[@]}"; do
  nombre="$(basename "$archivo")"
  version="${nombre%%_*}"
  if [ "$version" = "$version_con_foto" ] && [ "$datos_previos_cargados" -eq 0 ]; then
    echo "  ..  cargando datos con columnas antiguas (frente/reverso)"
    psql_sql -f "$carpeta_ci/datos_previos_tarjetas.sql"
    datos_previos_cargados=1
  fi
  echo "  ->  $nombre"
  psql_sql -f "$archivo"
  if [ "$version" = "$version_con_foto" ]; then
    psql_sql -f "$carpeta_ci/comprobar_datos_previos.sql"
    echo "  ok  datos previos conservados"
  fi
done
if [ "$datos_previos_cargados" -eq 0 ]; then
  echo "ERROR: no se encontró la migración $version_con_foto para probar datos previos" >&2
  exit 1
fi

# --- 4) Idempotencia --------------------------------------------------------------------
titulo "4/6 Reaplicando todas las migraciones (idempotencia)"
for archivo in "${migraciones[@]}"; do
  echo "  ->  $(basename "$archivo")"
  psql_sql -f "$archivo"
done

# --- 5) Verificación del esquema ------------------------------------------------------
titulo "5/6 Verificando el esquema"
resultado="$(psql_sql -t -A -F '|' -f "$verificacion")"

fallos=0
total=0
resumen=""
while IFS='|' read -r verificacion ok detalle; do
  [ -z "$verificacion" ] && continue
  total=$((total + 1))
  if [ "$ok" = "t" ]; then
    printf '  ok     %s\n' "$verificacion"
    resumen="$resumen| ✅ | $verificacion | $detalle |"$'\n'
  else
    printf '  FALLA  %s  (%s)\n' "$verificacion" "$detalle"
    resumen="$resumen| ❌ | $verificacion | $detalle |"$'\n'
    fallos=$((fallos + 1))
  fi
done <<< "$resultado"

if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  {
    echo "### Verificación de migraciones: $((total - fallos))/$total comprobaciones correctas"
    echo
    echo "| Estado | Comprobación | Detalle |"
    echo "|---|---|---|"
    printf '%s' "$resumen"
  } >> "$GITHUB_STEP_SUMMARY"
fi

if [ "$total" -eq 0 ]; then
  echo "ERROR: la verificación no devolvió ninguna fila" >&2
  exit 1
fi
if [ "$fallos" -gt 0 ]; then
  echo "ERROR: $fallos de $total comprobaciones fallaron" >&2
  exit 1
fi
echo "  $total/$total comprobaciones correctas"

# --- 6) Pruebas de RLS ------------------------------------------------------------------
titulo "6/6 Pruebas de RLS y triggers"
psql_sql -f "$carpeta_ci/pruebas_rls.sql" > /dev/null
echo "  ok  aislamiento entre usuarios, anon sin acceso y trigger de perfiles"

printf '\nMigraciones verificadas correctamente.\n'
