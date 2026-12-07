import { TarjetaActividad } from '@/features/actividades/components/tarjeta-actividad';
import { CATALOGO_ACTIVIDADES } from '@/features/actividades/data/catalogo-actividades';
import { obtenerSesion } from '@/lib/supabase/sesion';

export default async function PaginaDashboard() {
  const sesion = await obtenerSesion();
  const nombre = sesion?.email?.split('@')[0];

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
          {nombre ? `Hola, ${nombre}` : 'Hola'}
        </h1>
        <p className="mt-2 text-stone-600">
          Elige una actividad para practicar hoy.
        </p>
      </header>

      <section aria-label="Actividades" className="mt-8">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATALOGO_ACTIVIDADES.map((actividad) => (
            <li key={actividad.id}>
              <TarjetaActividad actividad={actividad} navegable />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
