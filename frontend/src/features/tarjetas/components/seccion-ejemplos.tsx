'use client';

import type { TemaEjemplo } from '@you-english/shared';
import { useActionState } from 'react';
import { Boton } from '@/components/ui/boton';
import { accionImportarEjemplo } from '../actions/importar-ejemplo';
import type { EstadoAccionTarjetas } from '../actions/estado-accion-tarjetas';

const estadoInicial: EstadoAccionTarjetas = {};

function TarjetaEjemplo({ tema }: { tema: TemaEjemplo }) {
  const [estado, accionFormulario, pendiente] = useActionState(
    accionImportarEjemplo,
    estadoInicial,
  );

  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white">
      {/* Ilustración estática del frontend (public/ejemplos). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={tema.imagenPortada}
        alt=""
        className="aspect-[4/3] w-full object-cover"
        loading="lazy"
      />
      <form action={accionFormulario} className="flex flex-1 flex-col gap-3 p-4">
        <input type="hidden" name="clave" value={tema.clave} />
        <div>
          <h3 className="font-semibold text-stone-900">{tema.nombre}</h3>
          <p className="text-sm text-stone-600">
            {tema.descripcion} · {tema.totalTarjetas} tarjetas
          </p>
        </div>
        {estado.error ? (
          <p className="text-sm text-red-600" role="alert">
            {estado.error}
          </p>
        ) : null}
        {tema.yaAgregado || estado.success ? (
          <p className="mt-auto text-sm font-medium text-teal-700" role="status">
            ✓ Ya está en tus temas
          </p>
        ) : (
          <Boton
            type="submit"
            variante="secundario"
            disabled={pendiente}
            className="mt-auto"
          >
            {pendiente ? 'Agregando…' : 'Agregar a mis temas'}
          </Boton>
        )}
      </form>
    </li>
  );
}

type Props = {
  temas: TemaEjemplo[];
};

export function SeccionEjemplos({ temas }: Props) {
  if (temas.length === 0) {
    return null;
  }
  return (
    <section aria-label="Temas de ejemplo" className="mt-12">
      <h2 className="text-xl font-semibold text-stone-900">Temas de ejemplo</h2>
      <p className="mt-1 text-sm text-stone-600">
        Agrega uno para ver cómo funcionan las tarjetas; luego crea los tuyos
        con tus propias fotos.
      </p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {temas.map((tema) => (
          <TarjetaEjemplo key={tema.clave} tema={tema} />
        ))}
      </ul>
    </section>
  );
}
