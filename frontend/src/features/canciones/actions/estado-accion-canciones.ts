import { ErrorApi } from '@/lib/api/cliente-http';

export type EstadoAccionCanciones = {
  error?: string;
  success?: string;
};

export function mensajeDeError(error: unknown, respaldo: string): string {
  if (error instanceof ErrorApi) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return respaldo;
}
