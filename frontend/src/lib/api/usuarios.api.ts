import type { RespuestaYo } from '@you-english/shared';
import { peticionApi } from './cliente-http';

export function obtenerYo(tokenAcceso: string): Promise<RespuestaYo> {
  return peticionApi<RespuestaYo>('/users/me', { token: tokenAcceso });
}
