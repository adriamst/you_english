import { BotonCerrarSesion } from '@/features/auth/components/boton-cerrar-sesion';
import { obtenerYo } from '@/lib/api/usuarios.api';
import { createClient } from '@/lib/supabase/server';

export default async function PaginaDashboard() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  let perfil: { id: string; email: string | null; creadoEn: string | null } | null =
    null;
  let errorApi: string | null = null;

  if (session?.access_token) {
    try {
      perfil = await obtenerYo(session.access_token);
    } catch (error) {
      errorApi =
        error instanceof Error ? error.message : 'No se pudo cargar el perfil';
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-8 px-6 py-16">
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-teal-800">you_english</p>
          <h1 className="mt-2 text-3xl font-semibold text-stone-900">Panel</h1>
          <p className="mt-2 text-stone-600">
            Sesión activa. Aquí verás tu usuario vía Nest + Supabase.
          </p>
        </div>
        <BotonCerrarSesion />
      </header>

      <section className="rounded-lg border border-stone-200 bg-white p-5">
        <h2 className="text-lg font-medium text-stone-900">Tu perfil (API)</h2>
        {errorApi ? (
          <p className="mt-3 text-sm text-amber-700">
            {errorApi}. Revisa que el backend esté corriendo y las variables
            secretas de Nest estén configuradas.
          </p>
        ) : null}
        {perfil ? (
          <dl className="mt-4 space-y-2 text-sm text-stone-700">
            <div>
              <dt className="font-medium text-stone-500">ID</dt>
              <dd>{perfil.id}</dd>
            </div>
            <div>
              <dt className="font-medium text-stone-500">Email</dt>
              <dd>{perfil.email ?? '—'}</dd>
            </div>
            <div>
              <dt className="font-medium text-stone-500">Creado</dt>
              <dd>{perfil.creadoEn ?? '—'}</dd>
            </div>
          </dl>
        ) : !errorApi ? (
          <p className="mt-3 text-sm text-stone-600">Sin sesión de API todavía.</p>
        ) : null}
      </section>
    </main>
  );
}
