import {
  PERMISO_GESTIONAR_PERMISOS,
  PERMISO_VER_CONFIGURACIONES,
  type RespuestaAdministracionPermisos,
} from '@you-english/shared';
import { AdministracionPermisos } from '@/features/permisos/components/administracion-permisos';
import { TarjetaMisPermisos } from '@/features/permisos/components/tarjeta-mis-permisos';
import {
  obtenerAdministracionPermisos,
  obtenerMisPermisos,
} from '@/lib/api/permisos.api';
import { obtenerSesion } from '@/lib/supabase/sesion';

export default async function PaginaConfiguraciones() {
  const sesion = await obtenerSesion();

  let permisos: string[] = [];
  let administracion: RespuestaAdministracionPermisos | null = null;
  let errorApi: string | null = null;

  if (sesion) {
    try {
      permisos = (await obtenerMisPermisos(sesion.tokenAcceso)).permisos;
      if (
        permisos.includes(PERMISO_VER_CONFIGURACIONES) &&
        permisos.includes(PERMISO_GESTIONAR_PERMISOS)
      ) {
        administracion = await obtenerAdministracionPermisos(
          sesion.tokenAcceso,
        );
      }
    } catch (error) {
      errorApi =
        error instanceof Error ? error.message : 'No se pudieron cargar los permisos';
    }
  }

  const puedeVer = permisos.includes(PERMISO_VER_CONFIGURACIONES);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
          Configuraciones
        </h1>
        <p className="mt-2 text-stone-600">
          Aquí ves tus permisos y, si eres administrador, los de los demás.
        </p>
      </header>

      {errorApi ? (
        <p className="text-sm text-amber-700" role="alert">
          {errorApi}. Revisa que el backend esté corriendo y que hayas ejecutado
          la migración de permisos.
        </p>
      ) : null}

      {!errorApi && !puedeVer ? (
        <section className="rounded-lg border border-stone-200 bg-white p-5">
          <h2 className="text-lg font-medium text-stone-900">Sin acceso</h2>
          <p className="mt-3 text-sm text-stone-600">
            No tienes el permiso <code>{PERMISO_VER_CONFIGURACIONES}</code>.
            Pídele a un administrador que te lo asigne.
          </p>
        </section>
      ) : null}

      {puedeVer ? <TarjetaMisPermisos permisos={permisos} /> : null}

      {administracion && sesion ? (
        <AdministracionPermisos
          administracion={administracion}
          idUsuarioActual={sesion.idUsuario}
        />
      ) : null}
    </main>
  );
}
