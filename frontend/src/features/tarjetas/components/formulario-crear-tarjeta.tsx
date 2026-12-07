'use client';

import { useActionState } from 'react';
import { AreaTexto } from '@/components/ui/area-texto';
import { Boton } from '@/components/ui/boton';
import { accionCrearTarjeta } from '../actions/crear-tarjeta';
import type { EstadoAccionTarjetas } from '../actions/estado-accion-tarjetas';

type Props = {
  idMazo: string;
};

const estadoInicial: EstadoAccionTarjetas = {};

export function FormularioCrearTarjeta({ idMazo }: Props) {
  const [estado, accionFormulario, pendiente] = useActionState(
    accionCrearTarjeta,
    estadoInicial,
  );

  return (
    <form
      action={accionFormulario}
      className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5"
    >
      <h2 className="text-lg font-semibold text-stone-900">Nueva tarjeta</h2>
      <input type="hidden" name="idMazo" value={idMazo} />
      <div className="grid gap-4 sm:grid-cols-2">
        <AreaTexto
          etiqueta="Frente (la pregunta)"
          name="frente"
          placeholder="Ej. to look forward to"
          maxLength={1000}
          required
        />
        <AreaTexto
          etiqueta="Reverso (la respuesta)"
          name="reverso"
          placeholder="Ej. esperar con ilusión"
          maxLength={1000}
          required
        />
      </div>
      {estado.error ? (
        <p className="text-sm text-red-600" role="alert">
          {estado.error}
        </p>
      ) : null}
      {estado.success ? (
        <p className="text-sm text-teal-700" role="status">
          {estado.success}
        </p>
      ) : null}
      <Boton type="submit" disabled={pendiente} className="self-start">
        {pendiente ? 'Guardando…' : 'Agregar tarjeta'}
      </Boton>
    </form>
  );
}
