'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Boton } from '@/components/ui/boton';
import { Entrada } from '@/components/ui/entrada';
import type { EstadoAccionAutenticacion } from '../actions/iniciar-sesion';
import { accionRegistrar } from '../actions/registrar';

const estadoInicial: EstadoAccionAutenticacion = {};

export function FormularioRegistro() {
  const [estado, accionFormulario, pendiente] = useActionState(
    accionRegistrar,
    estadoInicial,
  );

  return (
    <form action={accionFormulario} className="flex w-full max-w-sm flex-col gap-4">
      <Entrada
        etiqueta="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />
      <Entrada
        etiqueta="Contraseña"
        name="password"
        type="password"
        autoComplete="new-password"
        required
      />
      <Entrada
        etiqueta="Confirmar contraseña"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
      />
      {estado.error ? (
        <p className="text-sm text-red-600" role="alert">
          {estado.error}
        </p>
      ) : null}
      <Boton type="submit" disabled={pendiente}>
        {pendiente ? 'Creando…' : 'Crear cuenta'}
      </Boton>
      <p className="text-center text-sm text-stone-600">
        ¿Ya tienes cuenta?{' '}
        <Link href="/login" className="font-medium text-teal-800 underline">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
