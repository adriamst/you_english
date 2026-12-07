import type { Mazo, TemaEjemplo } from '@you-english/shared';
import { peticionApi } from './cliente-http';

export function listarTemasEjemplo(tokenAcceso: string): Promise<TemaEjemplo[]> {
  return peticionApi<TemaEjemplo[]>('/ejemplos-tarjetas', {
    token: tokenAcceso,
  });
}

export function importarTemaEjemplo(
  tokenAcceso: string,
  clave: string,
): Promise<Mazo> {
  return peticionApi<Mazo>(`/ejemplos-tarjetas/${clave}/importar`, {
    method: 'POST',
    token: tokenAcceso,
  });
}
