import type { Mazo, MazoResumen } from '@you-english/shared';
import { peticionApi } from './cliente-http';

export function listarMazos(tokenAcceso: string): Promise<MazoResumen[]> {
  return peticionApi<MazoResumen[]>('/mazos', { token: tokenAcceso });
}

export function obtenerMazo(
  tokenAcceso: string,
  idMazo: string,
): Promise<Mazo> {
  return peticionApi<Mazo>(`/mazos/${idMazo}`, { token: tokenAcceso });
}

export function crearMazo(
  tokenAcceso: string,
  datos: { nombre: string; descripcion?: string },
): Promise<Mazo> {
  return peticionApi<Mazo>('/mazos', {
    method: 'POST',
    token: tokenAcceso,
    body: datos,
  });
}

export function eliminarMazo(
  tokenAcceso: string,
  idMazo: string,
): Promise<void> {
  return peticionApi<void>(`/mazos/${idMazo}`, {
    method: 'DELETE',
    token: tokenAcceso,
  });
}
