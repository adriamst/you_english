import { redirect } from 'next/navigation';
import Link from 'next/link';
import type { DificultadCancion } from '@you-english/shared';
import { SelectorDificultad } from '@/features/canciones/components/selector-dificultad';
import { SesionCancion } from '@/features/canciones/components/sesion-cancion';
import { DIFICULTADES } from '@/features/canciones/schemas/cancion.schema';
import {
  listarCanciones,
  obtenerPartidaCancion,
} from '@/lib/api/canciones.api';
import { obtenerSesion } from '@/lib/supabase/sesion';

type Props = {
  params: Promise<{ idCancion: string }>;
  searchParams: Promise<{ dificultad?: string; jugar?: string }>;
};

function parsearDificultad(valor: string | undefined): DificultadCancion {
  if (valor && (DIFICULTADES as readonly string[]).includes(valor)) {
    return valor as DificultadCancion;
  }
  return 'intermedio';
}

export default async function PaginaCancion({ params, searchParams }: Props) {
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect('/login');
  }

  const { idCancion } = await params;
  const query = await searchParams;
  const dificultad = parsearDificultad(query.dificultad);
  const jugar = query.jugar === '1';

  if (jugar) {
    const partida = await obtenerPartidaCancion(
      sesion.tokenAcceso,
      idCancion,
      dificultad,
    );
    return (
      <main className="mx-auto w-full max-w-5xl px-6 py-10">
        <Link
          href={`/canciones/${idCancion}`}
          className="text-sm text-stone-600 hover:text-teal-800"
        >
          ← Cambiar dificultad
        </Link>
        <header className="mt-4">
          <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
            {partida.titulo}
          </h1>
          <p className="mt-1 text-stone-600">
            {partida.artista} · {partida.totalHuecos} huecos
          </p>
        </header>
        <div className="mt-8">
          <SesionCancion partida={partida} />
        </div>
      </main>
    );
  }

  const canciones = await listarCanciones(sesion.tokenAcceso);
  const meta = canciones.find((c) => c.id === idCancion);
  if (!meta) {
    redirect('/canciones');
  }

  return (
    <main className="mx-auto w-full max-w-lg px-6 py-10">
      <Link
        href="/canciones"
        className="text-sm text-stone-600 hover:text-teal-800"
      >
        ← Catálogo
      </Link>
      <header className="mt-4 mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
          {meta.titulo}
        </h1>
        <p className="mt-1 text-stone-600">{meta.artista}</p>
      </header>
      <SelectorDificultad
        idCancion={idCancion}
        dificultadInicial={dificultad}
      />
    </main>
  );
}
