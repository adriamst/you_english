'use client';

import type { LetraCancion } from '@you-english/shared';

type Props = {
  letra: LetraCancion;
  indiceLineaActiva: number;
  huecoActivo: { indiceLinea: number; indicePalabra: number } | null;
  escrito: string;
  completados: Set<string>;
};

export function PanelLetraHuecos({
  letra,
  indiceLineaActiva,
  huecoActivo,
  escrito,
  completados,
}: Props) {
  return (
    <div className="space-y-3 rounded-lg border border-stone-200 bg-white p-4">
      {letra.lineas.map((linea, i) => {
        const activa = i === indiceLineaActiva;
        return (
          <p
            key={`${linea.t}-${i}`}
            className={`flex flex-wrap gap-x-2 gap-y-1 text-lg leading-relaxed ${
              activa ? 'text-stone-900' : 'text-stone-400'
            }`}
          >
            {linea.palabras.map((palabra, j) => {
              const id = `${i}-${j}`;
              const esHueco = Boolean(palabra.esHueco);
              const hecho = completados.has(id);
              const esActual =
                huecoActivo?.indiceLinea === i &&
                huecoActivo?.indicePalabra === j;

              if (!esHueco) {
                return (
                  <span key={id} className="font-medium">
                    {palabra.texto}
                  </span>
                );
              }

              if (hecho) {
                return (
                  <span
                    key={id}
                    className="rounded bg-teal-50 px-1 font-semibold text-teal-800"
                  >
                    {palabra.texto}
                  </span>
                );
              }

              if (esActual) {
                return (
                  <span
                    key={id}
                    className="min-w-[3ch] rounded border-b-2 border-teal-600 px-1 font-semibold text-teal-900"
                  >
                    {escrito || '…'}
                  </span>
                );
              }

              return (
                <span
                  key={id}
                  className="min-w-[3ch] rounded border-b border-dashed border-stone-300 px-1 text-stone-300"
                >
                  {'·'.repeat(Math.min(palabra.texto.length, 8))}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
}
