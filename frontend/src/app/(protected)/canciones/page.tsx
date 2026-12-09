import { redirect } from 'next/navigation';
import { BuscadorCanciones } from '@/features/canciones/components/buscador-canciones';
import { ListaCanciones } from '@/features/canciones/components/lista-canciones';
import { ListaCancionesExternas } from '@/features/canciones/components/lista-canciones-externas';
import { accionBuscarExternas } from '@/features/canciones/actions/buscar-externas';
import { listarCanciones } from '@/lib/api/canciones.api';
import { obtenerSesion } from '@/lib/supabase/sesion';

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function PaginaCanciones({ searchParams }: Props) {
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect('/login');
  }

  const { q } = await searchParams;
  const consulta = q?.trim() ?? '';
  const canciones = await listarCanciones(
    sesion.tokenAcceso,
    consulta || undefined,
  );

  const externas =
    consulta.length >= 2 ? await accionBuscarExternas(consulta) : null;

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
          Canciones con teclado
        </h1>
        <p className="mt-2 text-stone-600">
          Busca en tu catálogo o en línea. Al agregar una canción se guarda la
          letra sincronizada y el vídeo de YouTube para jugar.
        </p>
      </header>

      <div className="mt-6">
        <BuscadorCanciones valorInicial={consulta} />
      </div>

      <section className="mt-8" aria-label="Tu catálogo">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-teal-800">
          En tu catálogo
        </h2>
        {consulta ? (
          <p className="mb-3 text-sm text-stone-600">
            {canciones.length === 0
              ? `Nada en catálogo para “${consulta}”.`
              : `${canciones.length} en catálogo para “${consulta}”.`}
          </p>
        ) : null}
        <ListaCanciones canciones={canciones} consultaActiva={consulta} />
      </section>

      {externas ? (
        <section className="mt-10" aria-label="Resultados en línea">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-teal-800">
            Buscar en línea
          </h2>
          <p className="mb-3 text-sm text-stone-600">
            Letras con tiempos vía LRCLIB. Con{' '}
            <code className="text-xs">YOUTUBE_API_KEY</code> el vídeo se elige
            solo; si falta la clave, pega el enlace de YouTube al agregar.
          </p>
          <ListaCancionesExternas
            resultados={externas.resultados ?? []}
            error={externas.error}
          />
        </section>
      ) : null}
    </main>
  );
}
