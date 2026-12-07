import Link from 'next/link';
import type { Actividad } from '../data/catalogo-actividades';
import { IconoActividad } from './icono-actividad';

type Props = {
  actividad: Actividad;
  /** Si es true y la actividad está disponible, toda la tarjeta es un enlace. */
  navegable?: boolean;
};

function Contenido({ actividad }: { actividad: Actividad }) {
  const disponible = actividad.estado === 'disponible';

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          className={`flex size-11 items-center justify-center rounded-xl ${
            disponible ? 'bg-teal-100 text-teal-800' : 'bg-stone-100 text-stone-500'
          }`}
        >
          <IconoActividad icono={actividad.icono} />
        </span>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            disponible
              ? 'bg-teal-50 text-teal-800'
              : 'bg-stone-100 text-stone-600'
          }`}
        >
          {disponible ? 'Disponible' : 'Próximamente'}
        </span>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-stone-900">
        {actividad.titulo}
      </h3>
      <p className="mt-2 text-sm leading-6 text-stone-600">
        {actividad.descripcion}
      </p>
    </>
  );
}

export function TarjetaActividad({ actividad, navegable = false }: Props) {
  const base = 'flex h-full flex-col rounded-2xl border bg-white p-6';

  if (navegable && actividad.estado === 'disponible' && actividad.href) {
    return (
      <Link
        href={actividad.href}
        className={`${base} border-stone-200 transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700`}
      >
        <Contenido actividad={actividad} />
        <span className="mt-4 text-sm font-medium text-teal-800">Abrir →</span>
      </Link>
    );
  }

  return (
    <div
      className={`${base} ${
        actividad.estado === 'disponible'
          ? 'border-stone-200'
          : 'border-dashed border-stone-300 bg-stone-50/60'
      }`}
    >
      <Contenido actividad={actividad} />
    </div>
  );
}
