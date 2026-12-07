'use client';

import { useActionState } from 'react';
import { Boton } from '@/components/ui/boton';
import { Entrada } from '@/components/ui/entrada';
import { accionCrearMazo } from '../actions/crear-mazo';
import type { EstadoAccionTarjetas } from '../actions/estado-accion-tarjetas';

const estadoInicial: EstadoAccionTarjetas = {};

export function FormularioCrearMazo() {
  const [estado, accionFormulario, pendiente] = useActionState(
    accionCrearMazo,
    estadoInicial,
  );

  return (
    <form
      action={accionFormulario}
      className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5"
    >
      <h2 className="text-lg font-semibold text-stone-900">Nuevo mazo</h2>
      <Entrada
        etiqueta="Nombre"
        name="nombre"
        placeholder="Ej. Verbos irregulares"
        maxLength={80}
        required
      />
      <Entrada
        etiqueta="Descripción (opcional)"
        name="descripcion"
        placeholder="Ej. Los 50 más usados"
        maxLength={300}
      />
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
        {pendiente ? 'Creando…' : 'Crear mazo'}
      </Boton>
    </form>
  );
}
