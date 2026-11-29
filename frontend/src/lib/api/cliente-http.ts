import { entorno } from '@/config/env';

type OpcionesPeticion = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  token?: string;
  body?: unknown;
};

export async function peticionApi<T>(
  ruta: string,
  opciones: OpcionesPeticion = {},
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (opciones.token) {
    headers.Authorization = `Bearer ${opciones.token}`;
  }

  const respuesta = await fetch(`${entorno.apiUrl}${ruta}`, {
    method: opciones.method ?? 'GET',
    headers,
    body: opciones.body ? JSON.stringify(opciones.body) : undefined,
    cache: 'no-store',
  });

  if (!respuesta.ok) {
    const cuerpoError = (await respuesta.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new Error(
      cuerpoError?.message ?? `Error de API ${respuesta.status}`,
    );
  }

  return respuesta.json() as Promise<T>;
}
