import type {
  RespuestaAdministracionPermisos,
  RespuestaMisPermisos,
  UsuarioConPermisos,
} from '@you-english/shared';
import { cache } from 'react';
import { peticionApi } from './cliente-http';

/** Con `cache` el layout y la página comparten una sola llamada por petición. */
export const obtenerMisPermisos = cache(
  (tokenAcceso: string): Promise<RespuestaMisPermisos> =>
    peticionApi<RespuestaMisPermisos>('/permisos/mios', {
      token: tokenAcceso,
    }),
);

export function obtenerAdministracionPermisos(
  tokenAcceso: string,
): Promise<RespuestaAdministracionPermisos> {
  return peticionApi<RespuestaAdministracionPermisos>('/permisos/administracion', {
    token: tokenAcceso,
  });
}

export function actualizarPermisosDeUsuario(
  tokenAcceso: string,
  idUsuario: string,
  permisos: string[],
): Promise<UsuarioConPermisos> {
  return peticionApi<UsuarioConPermisos>(`/permisos/usuarios/${idUsuario}`, {
    method: 'PUT',
    token: tokenAcceso,
    body: { permisos },
  });
}
