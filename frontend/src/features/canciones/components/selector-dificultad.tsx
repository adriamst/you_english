'use client';

import type { DificultadCancion } from '@you-english/shared';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Boton } from '@/components/ui/boton';

const OPCIONES: { valor: DificultadCancion; etiqueta: string; ayuda: string }[] =
  [
    {
      valor: 'principiante',
      etiqueta: 'Principiante',
      ayuda: '≈10 % de huecos',
    },
    {
      valor: 'intermedio',
      etiqueta: 'Intermedio',
      ayuda: '≈25 % de huecos',
    },
    {
      valor: 'avanzado',
      etiqueta: 'Avanzado',
      ayuda: '≈50 % de huecos',
    },
    {
      valor: 'experto',
      etiqueta: 'Experto',
      ayuda: 'Todas las palabras',
    },
  ];

type Props = {
  idCancion: string;
  dificultadInicial?: DificultadCancion;
};

export function SelectorDificultad({
  idCancion,
  dificultadInicial = 'intermedio',
}: Props) {
  const router = useRouter();
  const [dificultad, setDificultad] =
    useState<DificultadCancion>(dificultadInicial);
  const [pendiente, iniciar] = useTransition();

  return (
    <div className="space-y-4 rounded-lg border border-stone-200 bg-white p-4">
      <h2 className="text-lg font-semibold text-stone-900">Dificultad</h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {OPCIONES.map((opcion) => {
          const activa = dificultad === opcion.valor;
          return (
            <button
              key={opcion.valor}
              type="button"
              onClick={() => setDificultad(opcion.valor)}
              className={`rounded-md border px-3 py-2 text-left transition ${
                activa
                  ? 'border-teal-600 bg-teal-50 text-teal-900'
                  : 'border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              <span className="block font-medium">{opcion.etiqueta}</span>
              <span className="text-sm text-stone-500">{opcion.ayuda}</span>
            </button>
          );
        })}
      </div>
      <Boton
        type="button"
        disabled={pendiente}
        onClick={() => {
          iniciar(() => {
            router.push(
              `/canciones/${idCancion}?dificultad=${dificultad}&jugar=1`,
            );
          });
        }}
      >
        {pendiente ? 'Cargando…' : 'Empezar'}
      </Boton>
    </div>
  );
}
