'use client';

import type { CalidadRepaso } from '@you-english/shared';
import { useCallback, useEffect, useState, useTransition } from 'react';
import { Boton } from '@/components/ui/boton';
import { EnlaceBoton } from '@/components/ui/enlace-boton';
import { accionRegistrarRepaso } from '../actions/registrar-repaso';

export type TarjetaEstudio = {
  id: string;
  nombre: string;
  significado: string | null;
  imagenUrl: string | null;
};

type Props = {
  idMazo: string;
  nombreMazo: string;
  tarjetas: TarjetaEstudio[];
};

type OpcionRespuesta = {
  calidad: CalidadRepaso;
  etiqueta: string;
  ayuda: string;
  atajo: string;
  clases: string;
};

const OPCIONES: OpcionRespuesta[] = [
  {
    calidad: 'otra_vez',
    etiqueta: 'Otra vez',
    ayuda: 'No la sabía',
    atajo: '1',
    clases: 'border-red-200 text-red-700 hover:bg-red-50',
  },
  {
    calidad: 'dificil',
    etiqueta: 'Difícil',
    ayuda: 'Con esfuerzo',
    atajo: '2',
    clases: 'border-amber-200 text-amber-700 hover:bg-amber-50',
  },
  {
    calidad: 'bien',
    etiqueta: 'Bien',
    ayuda: 'La recordé',
    atajo: '3',
    clases: 'border-teal-200 text-teal-800 hover:bg-teal-50',
  },
  {
    calidad: 'facil',
    etiqueta: 'Fácil',
    ayuda: 'Sin pensar',
    atajo: '4',
    clases: 'border-sky-200 text-sky-700 hover:bg-sky-50',
  },
];

export function SesionEstudio({ idMazo, nombreMazo, tarjetas }: Props) {
  const [cola, setCola] = useState<TarjetaEstudio[]>(tarjetas);
  const [mostrarReverso, setMostrarReverso] = useState(false);
  const [repasadas, setRepasadas] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [guardando, iniciarTransicion] = useTransition();

  const actual = cola[0];
  const total = tarjetas.length;
  const completadas = Math.max(0, total - cola.length);

  const responder = useCallback(
    (calidad: CalidadRepaso) => {
      if (!actual || guardando) {
        return;
      }
      setError(null);
      iniciarTransicion(async () => {
        const resultado = await accionRegistrarRepaso(
          idMazo,
          actual.id,
          calidad,
        );
        if (resultado.error) {
          setError(resultado.error);
          return;
        }
        setRepasadas((n) => n + 1);
        setMostrarReverso(false);
        // "Otra vez" vuelve al final de la cola, como en Anki.
        setCola((previa) =>
          calidad === 'otra_vez'
            ? [...previa.slice(1), previa[0]]
            : previa.slice(1),
        );
      });
    },
    [actual, guardando, idMazo],
  );

  useEffect(() => {
    function alPulsarTecla(evento: KeyboardEvent) {
      if (evento.metaKey || evento.ctrlKey || evento.altKey) {
        return;
      }
      if (!mostrarReverso) {
        if (evento.key === ' ' || evento.key === 'Enter') {
          evento.preventDefault();
          setMostrarReverso(true);
        }
        return;
      }
      const opcion = OPCIONES.find((o) => o.atajo === evento.key);
      if (opcion) {
        evento.preventDefault();
        responder(opcion.calidad);
      }
    }

    window.addEventListener('keydown', alPulsarTecla);
    return () => window.removeEventListener('keydown', alPulsarTecla);
  }, [mostrarReverso, responder]);

  if (total === 0) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
        <p className="text-xl font-semibold text-stone-900">
          No hay tarjetas pendientes
        </p>
        <p className="mt-2 text-stone-600">
          Ya repasaste todo lo de «{nombreMazo}». Vuelve más tarde o agrega
          tarjetas nuevas.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <EnlaceBoton href={`/tarjetas/${idMazo}`}>Ver el tema</EnlaceBoton>
          <EnlaceBoton href="/tarjetas" variante="secundario">
            Mis temas
          </EnlaceBoton>
        </div>
      </div>
    );
  }

  if (!actual) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
        <p className="text-xl font-semibold text-stone-900">
          ¡Sesión terminada!
        </p>
        <p className="mt-2 text-stone-600">
          Hiciste {repasadas} {repasadas === 1 ? 'repaso' : 'repasos'} en «
          {nombreMazo}».
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <EnlaceBoton href={`/tarjetas/${idMazo}/estudiar`}>
            Seguir estudiando
          </EnlaceBoton>
          <EnlaceBoton href="/tarjetas" variante="secundario">
            Mis temas
          </EnlaceBoton>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="flex items-center justify-between text-sm text-stone-600">
          <span>
            Quedan <strong className="text-stone-900">{cola.length}</strong>
          </span>
          <span>
            {completadas} de {total}
          </span>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={completadas}
          aria-label="Progreso de la sesión"
        >
          <div
            className="h-full rounded-full bg-teal-600 transition-all"
            style={{ width: `${(completadas / total) * 100}%` }}
          />
        </div>
      </div>

      <section
        className="flex flex-col items-center gap-5 rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm"
        aria-live="polite"
      >
        {actual.imagenUrl ? (
          <button
            type="button"
            onClick={() => setMostrarReverso(true)}
            disabled={mostrarReverso}
            aria-label="Mostrar respuesta"
            className="block w-full max-w-md overflow-hidden rounded-xl border border-stone-200 bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 enabled:cursor-pointer"
          >
            {/* URL firmada de Storage, ya reducida por el backend. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={actual.imagenUrl}
              alt={mostrarReverso ? `Foto de ${actual.nombre}` : 'Foto de la tarjeta'}
              className="aspect-[4/3] w-full object-cover"
              draggable={false}
            />
          </button>
        ) : (
          <p className="whitespace-pre-wrap text-2xl font-semibold text-stone-900">
            {actual.nombre}
          </p>
        )}

        {mostrarReverso ? (
          <div className="w-full border-t border-stone-200 pt-5">
            {actual.imagenUrl ? (
              <p className="text-3xl font-semibold text-teal-800">
                {actual.nombre}
              </p>
            ) : null}
            {actual.significado ? (
              <p className="mt-2 whitespace-pre-wrap text-lg text-stone-700">
                {actual.significado}
              </p>
            ) : null}
          </div>
        ) : actual.imagenUrl ? (
          <p className="text-sm text-stone-500">¿Cómo se dice en inglés?</p>
        ) : null}
      </section>

      {error ? (
        <p className="text-center text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      {mostrarReverso ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {OPCIONES.map((opcion) => (
            <button
              key={opcion.calidad}
              type="button"
              onClick={() => responder(opcion.calidad)}
              disabled={guardando}
              className={`flex flex-col items-center gap-0.5 rounded-lg border bg-white px-3 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50 ${opcion.clases}`}
            >
              <span>{opcion.etiqueta}</span>
              <span className="text-xs font-normal text-stone-500">
                {opcion.ayuda} · tecla {opcion.atajo}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <Boton
          onClick={() => setMostrarReverso(true)}
          className="w-full py-3 text-base"
        >
          Mostrar respuesta
          <span className="ml-2 text-xs font-normal opacity-80">(Espacio)</span>
        </Boton>
      )}
    </div>
  );
}
