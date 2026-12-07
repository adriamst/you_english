import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { SesionEstudio } from '@/features/tarjetas/components/sesion-estudio';
import { ErrorApi } from '@/lib/api/cliente-http';
import { obtenerMazo } from '@/lib/api/mazos.api';
import { listarTarjetasPendientes } from '@/lib/api/tarjetas.api';
import { obtenerSesion } from '@/lib/supabase/sesion';

type Props = {
  params: Promise<{ idMazo: string }>;
};

export default async function PaginaEstudiar({ params }: Props) {
  const { idMazo } = await params;
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect('/login');
  }

  let datos;
  try {
    datos = await Promise.all([
      obtenerMazo(sesion.tokenAcceso, idMazo),
      listarTarjetasPendientes(sesion.tokenAcceso, idMazo),
    ]);
  } catch (error) {
    if (error instanceof ErrorApi && (error.estado === 404 || error.estado === 400)) {
      notFound();
    }
    throw error;
  }

  const [mazo, pendientes] = datos;

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-10">
      <Link
        href={`/tarjetas/${mazo.id}`}
        className="text-sm font-medium text-teal-800 underline underline-offset-2"
      >
        ← {mazo.nombre}
      </Link>
      <h1 className="mt-4 mb-6 text-2xl font-semibold tracking-tight text-stone-900">
        Estudiar
      </h1>
      {/* Solo se envían al cliente los campos que la sesión necesita. */}
      <SesionEstudio
        idMazo={mazo.id}
        nombreMazo={mazo.nombre}
        tarjetas={pendientes.map(({ id, nombre, significado, imagenUrl }) => ({
          id,
          nombre,
          significado,
          imagenUrl,
        }))}
      />
    </main>
  );
}
