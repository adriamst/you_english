import { redirect } from 'next/navigation';
import { FormularioCrearMazo } from '@/features/tarjetas/components/formulario-crear-mazo';
import { ListaMazos } from '@/features/tarjetas/components/lista-mazos';
import { SeccionEjemplos } from '@/features/tarjetas/components/seccion-ejemplos';
import { listarTemasEjemplo } from '@/lib/api/ejemplos.api';
import { listarMazos } from '@/lib/api/mazos.api';
import { obtenerSesion } from '@/lib/supabase/sesion';

export default async function PaginaTarjetas() {
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect('/login');
  }

  const [mazos, ejemplos] = await Promise.all([
    listarMazos(sesion.tokenAcceso),
    listarTemasEjemplo(sesion.tokenAcceso),
  ]);
  const totalPendientes = mazos.reduce((suma, mazo) => suma + mazo.pendientes, 0);

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
          Tarjetas Anki
        </h1>
        <p className="mt-2 text-stone-600">
          {totalPendientes > 0
            ? `Tienes ${totalPendientes} ${totalPendientes === 1 ? 'tarjeta' : 'tarjetas'} por repasar hoy.`
            : 'Crea temas (Hogar, Comida…), agrega tarjetas con foto y repásalas con repetición espaciada.'}
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label="Mis temas">
          <ListaMazos mazos={mazos} />
        </section>
        <aside>
          <FormularioCrearMazo />
        </aside>
      </div>

      <SeccionEjemplos temas={ejemplos} />
    </main>
  );
}
