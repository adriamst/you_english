import { TarjetaActividad } from '@/features/actividades/components/tarjeta-actividad';
import { CATALOGO_ACTIVIDADES } from '@/features/actividades/data/catalogo-actividades';

export function SeccionActividades() {
  return (
    <section
      aria-labelledby="titulo-actividades"
      className="border-y border-stone-200 bg-white"
    >
      <div className="mx-auto w-full max-w-5xl px-6 py-16">
        <h2
          id="titulo-actividades"
          className="text-3xl font-semibold tracking-tight text-stone-900"
        >
          Una plataforma, varias actividades
        </h2>
        <p className="mt-3 max-w-2xl text-stone-600">
          Cada actividad trabaja una habilidad distinta. Entra, elige la que
          quieras y practica unos minutos al día.
        </p>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATALOGO_ACTIVIDADES.map((actividad) => (
            <li key={actividad.id}>
              <TarjetaActividad actividad={actividad} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
