import type {
  CancionPartida,
  CancionResumen,
  DificultadCancion,
  ResultadoCancion,
} from '@you-english/shared';
import { peticionApi } from './cliente-http';

export function listarCanciones(
  tokenAcceso: string,
): Promise<CancionResumen[]> {
  return peticionApi<CancionResumen[]>('/canciones', { token: tokenAcceso });
}

export function obtenerPartidaCancion(
  tokenAcceso: string,
  idCancion: string,
  dificultad: DificultadCancion,
): Promise<CancionPartida> {
  const query = new URLSearchParams({ dificultad });
  return peticionApi<CancionPartida>(
    `/canciones/${idCancion}?${query.toString()}`,
    { token: tokenAcceso },
  );
}

export function guardarResultadoCancion(
  tokenAcceso: string,
  idCancion: string,
  datos: {
    dificultad: DificultadCancion;
    puntuacion: number;
    aciertos: number;
    fallos: number;
    completada: boolean;
  },
): Promise<ResultadoCancion> {
  return peticionApi<ResultadoCancion>(`/canciones/${idCancion}/resultados`, {
    method: 'POST',
    token: tokenAcceso,
    body: datos,
  });
}
