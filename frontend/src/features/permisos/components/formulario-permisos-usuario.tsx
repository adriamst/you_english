'use client';

import type { PermisoCatalogo, UsuarioConPermisos } from '@you-english/shared';
import { useActionState } from 'react';
import { Boton } from '@/components/ui/boton';
import {
  accionActualizarPermisosUsuario,
  type EstadoAccionPermisos,
} from '../actions/actualizar-permisos-usuario';

type Props = {
  usuario: UsuarioConPermisos;
  catalogo: PermisoCatalogo[];
  esUsuarioActual: boolean;
};

const estadoInicial: EstadoAccionPermisos = {};

export function FormularioPermisosUsuario({
  usuario,
  catalogo,
  esUsuarioActual,
}: Props) {
  const [estado, accionFormulario, pendiente] = useActionState(
    accionActualizarPermisosUsuario,
    estadoInicial,
  );

  return (
    <form
      action={accionFormulario}
      className="flex flex-col gap-3 rounded-lg border border-stone-200 bg-white p-4"
    >
      <input type="hidden" name="idUsuario" value={usuario.id} />

      <div>
        <p className="text-sm font-medium text-stone-900">
          {usuario.email ?? 'Sin email'}
          {esUsuarioActual ? (
            <span className="ml-2 rounded bg-teal-50 px-1.5 py-0.5 text-xs text-teal-800">
              Tú
            </span>
          ) : null}
        </p>
        <p className="text-xs text-stone-500">{usuario.id}</p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">Permisos de {usuario.email ?? usuario.id}</legend>
        {catalogo.map((permiso) => (
          <label key={permiso.codigo} className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              name="permisos"
              value={permiso.codigo}
              defaultChecked={usuario.permisos.includes(permiso.codigo)}
              className="mt-0.5"
            />
            <span>
              <span className="font-medium text-stone-800">{permiso.codigo}</span>
              <span className="block text-stone-600">{permiso.descripcion}</span>
            </span>
          </label>
        ))}
      </fieldset>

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
        {pendiente ? 'Guardando…' : 'Guardar permisos'}
      </Boton>
    </form>
  );
}
