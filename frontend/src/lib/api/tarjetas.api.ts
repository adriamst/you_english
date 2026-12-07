import type { CalidadRepaso, Tarjeta } from '@you-english/shared';
import { peticionApi } from './cliente-http';

export function listarTarjetas(
  tokenAcceso: string,
  idMazo: string,
): Promise<Tarjeta[]> {
  return peticionApi<Tarjeta[]>(`/mazos/${idMazo}/tarjetas`, {
    token: tokenAcceso,
  });
}

export function listarTarjetasPendientes(
  tokenAcceso: string,
  idMazo: string,
): Promise<Tarjeta[]> {
  return peticionApi<Tarjeta[]>(`/mazos/${idMazo}/tarjetas/pendientes`, {
    token: tokenAcceso,
  });
}

export function crearTarjeta(
  tokenAcceso: string,
  idMazo: string,
  datos: { frente: string; reverso: string },
): Promise<Tarjeta> {
  return peticionApi<Tarjeta>(`/mazos/${idMazo}/tarjetas`, {
    method: 'POST',
    token: tokenAcceso,
    body: datos,
  });
}

export function eliminarTarjeta(
  tokenAcceso: string,
  idMazo: string,
  idTarjeta: string,
): Promise<void> {
  return peticionApi<void>(`/mazos/${idMazo}/tarjetas/${idTarjeta}`, {
    method: 'DELETE',
    token: tokenAcceso,
  });
}

export function registrarRepaso(
  tokenAcceso: string,
  idMazo: string,
  idTarjeta: string,
  calidad: CalidadRepaso,
): Promise<Tarjeta> {
  return peticionApi<Tarjeta>(
    `/mazos/${idMazo}/tarjetas/${idTarjeta}/repasos`,
    { method: 'POST', token: tokenAcceso, body: { calidad } },
  );
}
