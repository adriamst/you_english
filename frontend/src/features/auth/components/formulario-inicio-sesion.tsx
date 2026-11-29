'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { Boton } from '@/components/ui/boton';
import { Entrada } from '@/components/ui/entrada';
import {
  accionIniciarSesion,
  type EstadoAccionAutenticacion,
} from '../actions/iniciar-sesion';

const estadoInicial: EstadoAccionAutenticacion = {};

export function FormularioInicioSesion() {
  const [estado, accionFormulario, pendiente] = useActionState(
    accionIniciarSesion,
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
        autoComplete="current-password"
        required
      />
      {estado.error ? (
        <p className="text-sm text-red-600" role="alert">
          {estado.error}
        </p>
      ) : null}
      <Boton type="submit" disabled={pendiente}>
        {pendiente ? 'Entrando…' : 'Iniciar sesión'}
      </Boton>
      <p className="text-center text-sm text-stone-600">
        ¿No tienes cuenta?{' '}
        <Link href="/register" className="font-medium text-teal-800 underline">
          Regístrate
        </Link>
      </p>
    </form>
  );
}
