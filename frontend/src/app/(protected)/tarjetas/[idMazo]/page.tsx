import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { EnlaceBoton } from '@/components/ui/enlace-boton';
import { accionEliminarMazo } from '@/features/tarjetas/actions/eliminar-mazo';
import { BotonEliminarConConfirmacion } from '@/features/tarjetas/components/boton-eliminar-confirmacion';
import { FormularioCrearTarjeta } from '@/features/tarjetas/components/formulario-crear-tarjeta';
import { ListaTarjetas } from '@/features/tarjetas/components/lista-tarjetas';
import { ErrorApi } from '@/lib/api/cliente-http';
import { obtenerMazo } from '@/lib/api/mazos.api';
import { listarTarjetas } from '@/lib/api/tarjetas.api';
import { obtenerSesion } from '@/lib/supabase/sesion';

type Props = {
  params: Promise<{ idMazo: string }>;
};

export default async function PaginaMazo({ params }: Props) {
  const { idMazo } = await params;
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect('/login');
  }

  let datos;
  try {
    datos = await Promise.all([
      obtenerMazo(sesion.tokenAcceso, idMazo),
      listarTarjetas(sesion.tokenAcceso, idMazo),
    ]);
  } catch (error) {
    if (error instanceof ErrorApi && (error.estado === 404 || error.estado === 400)) {
      notFound();
    }
    throw error;
  }

  const [mazo, tarjetas] = datos;
  const pendientes = tarjetas.filter((tarjeta) => tarjeta.pendiente).length;

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <Link
        href="/tarjetas"
        className="text-sm font-medium text-teal-800 underline underline-offset-2"
      >
        ← Mis mazos
      </Link>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
            {mazo.nombre}
          </h1>
          {mazo.descripcion ? (
            <p className="mt-2 text-stone-600">{mazo.descripcion}</p>
          ) : null}
          <p className="mt-2 text-sm text-stone-500">
            {tarjetas.length} {tarjetas.length === 1 ? 'tarjeta' : 'tarjetas'} ·{' '}
            {pendientes} por repasar
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {pendientes > 0 ? (
            <EnlaceBoton href={`/tarjetas/${mazo.id}/estudiar`}>
              Estudiar ({pendientes})
            </EnlaceBoton>
          ) : null}
          <BotonEliminarConConfirmacion
            accion={accionEliminarMazo}
            campos={{ idMazo: mazo.id }}
            mensajeConfirmacion={`¿Eliminar el mazo "${mazo.nombre}" y todas sus tarjetas?`}
            etiqueta="Eliminar mazo"
          />
        </div>
      </header>

      <div className="mt-8 flex flex-col gap-8">
        <FormularioCrearTarjeta idMazo={mazo.id} />
        <section aria-label="Tarjetas del mazo" className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-stone-900">Tarjetas</h2>
          <ListaTarjetas idMazo={mazo.id} tarjetas={tarjetas} />
        </section>
      </div>
    </main>
  );
}
