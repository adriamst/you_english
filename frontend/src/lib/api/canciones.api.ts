import type {
  CancionExterna,
  CancionPartida,
  CancionResumen,
  DificultadCancion,
  ResultadoCancion,
} from '@you-english/shared';
import { peticionApi } from './cliente-http';

export function listarCanciones(
  tokenAcceso: string,
  textoBusqueda?: string,
): Promise<CancionResumen[]> {
  const query = new URLSearchParams();
  const q = textoBusqueda?.trim();
  if (q) {
    query.set('q', q);
  }
  const sufijo = query.size > 0 ? `?${query.toString()}` : '';
  return peticionApi<CancionResumen[]>(`/canciones${sufijo}`, {
    token: tokenAcceso,
  });
}

export function buscarCancionesExternas(
  tokenAcceso: string,
  textoBusqueda: string,
): Promise<CancionExterna[]> {
  const query = new URLSearchParams({ q: textoBusqueda.trim() });
  return peticionApi<CancionExterna[]>(
    `/canciones/buscar-externas?${query.toString()}`,
    { token: tokenAcceso },
  );
}

export function importarCancion(
  tokenAcceso: string,
  datos: { idLrclib: number; youtubeUrlOId?: string },
): Promise<CancionResumen> {
  return peticionApi<CancionResumen>('/canciones/importar', {
    method: 'POST',
    token: tokenAcceso,
    body: datos,
  });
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
