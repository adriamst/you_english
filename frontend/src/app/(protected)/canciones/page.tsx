import { redirect } from 'next/navigation';
import { ListaCanciones } from '@/features/canciones/components/lista-canciones';
import { listarCanciones } from '@/lib/api/canciones.api';
import { obtenerSesion } from '@/lib/supabase/sesion';

export default async function PaginaCanciones() {
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect('/login');
  }

  const canciones = await listarCanciones(sesion.tokenAcceso);

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
          Canciones con teclado
        </h1>
        <p className="mt-2 text-stone-600">
          Escucha la canción y rellena los huecos. Si te equivocas o te atrasas,
          el vídeo se pausa hasta que escribas la palabra correcta.
        </p>
      </header>

      <section className="mt-8" aria-label="Catálogo de canciones">
        <ListaCanciones canciones={canciones} />
      </section>
    </main>
  );
}
