'use client';

import { Boton } from '@/components/ui/boton';
import { EnlaceBoton } from '@/components/ui/enlace-boton';

export default function ErrorProtegido({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold text-stone-900">
        Algo salió mal
      </h1>
      <p className="text-stone-600">
        {error.message || 'No se pudo cargar esta pantalla.'}
      </p>
      <p className="text-sm text-stone-500">
        Revisa que el backend esté corriendo y que hayas ejecutado las
        migraciones de Supabase.
      </p>
      <div className="flex gap-3">
        <Boton onClick={reset}>Reintentar</Boton>
        <EnlaceBoton href="/dashboard" variante="secundario">
          Ir a actividades
        </EnlaceBoton>
      </div>
    </main>
  );
}
