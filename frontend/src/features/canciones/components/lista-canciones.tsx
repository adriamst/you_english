import type { CancionResumen } from '@you-english/shared';
import Link from 'next/link';
import { EnlaceBoton } from '@/components/ui/enlace-boton';

type Props = {
  canciones: CancionResumen[];
  /** Si hay búsqueda activa y 0 resultados, el mensaje lo pone la página. */
  consultaActiva?: string;
};

export function ListaCanciones({ canciones, consultaActiva = '' }: Props) {
  if (canciones.length === 0) {
    if (consultaActiva) {
      return null;
    }
    return (
      <p className="rounded-lg border border-dashed border-stone-300 bg-stone-50 px-4 py-8 text-center text-stone-600">
        Aún no hay canciones en el catálogo. Cuando se carguen en la base de
        datos aparecerán aquí.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
      {canciones.map((cancion) => (
        <li
          key={cancion.id}
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-4"
        >
          <div>
            <Link
              href={`/canciones/${cancion.id}`}
              className="text-lg font-semibold text-stone-900 hover:text-teal-800"
            >
              {cancion.titulo}
            </Link>
            <p className="text-sm text-stone-600">{cancion.artista}</p>
          </div>
          <EnlaceBoton href={`/canciones/${cancion.id}`}>Jugar</EnlaceBoton>
        </li>
      ))}
    </ul>
  );
}
