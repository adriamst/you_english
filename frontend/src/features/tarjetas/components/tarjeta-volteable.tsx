'use client';

import { useState } from 'react';

type Props = {
  nombre: string;
  significado: string | null;
  imagenUrl: string | null;
};

/**
 * Tarjeta con foto: al frente solo se ve la foto; al tocarla se da vuelta
 * y muestra el nombre y su significado o comentario.
 */
export function TarjetaVolteable({ nombre, significado, imagenUrl }: Props) {
  const [volteada, setVolteada] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setVolteada((valor) => !valor)}
      aria-pressed={volteada}
      className="block w-full rounded-xl text-left [perspective:1000px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
    >
      <span
        className={`relative block aspect-[4/3] w-full transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${
          volteada ? '[transform:rotateY(180deg)]' : ''
        }`}
      >
        {/* Frente: solo la foto */}
        <span
          aria-hidden={volteada}
          className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-stone-100 shadow-sm [backface-visibility:hidden]"
        >
          {imagenUrl ? (
            // Las fotos son URLs firmadas de Storage ya reducidas: no pasan por el optimizador de Next.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imagenUrl}
              alt={`Foto de la tarjeta ${nombre}`}
              className="h-full w-full object-cover"
              loading="lazy"
              draggable={false}
            />
          ) : (
            <span className="px-4 text-center text-xl font-semibold text-stone-900">
              {nombre}
            </span>
          )}
        </span>

        {/* Reverso: nombre y significado */}
        <span
          aria-hidden={!volteada}
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 overflow-y-auto rounded-xl border border-teal-200 bg-teal-50 p-4 text-center shadow-sm [backface-visibility:hidden] [transform:rotateY(180deg)]"
        >
          <span className="text-2xl font-semibold text-teal-900">{nombre}</span>
          {significado ? (
            <span className="whitespace-pre-wrap text-sm text-stone-700">
              {significado}
            </span>
          ) : null}
        </span>
      </span>
      <span className="sr-only">
        {volteada ? 'Mostrando nombre y significado.' : 'Toca para ver el nombre y significado.'}
      </span>
    </button>
  );
}
