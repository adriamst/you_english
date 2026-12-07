import { entorno } from '@/config/env';

type OpcionesPeticion = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  token?: string;
  body?: unknown;
  /** Para subir archivos (multipart). Si se indica, se ignora `body`. */
  formulario?: FormData;
};

export class ErrorApi extends Error {
  constructor(
    mensaje: string,
    readonly estado: number,
  ) {
    super(mensaje);
    this.name = 'ErrorApi';
  }
}

export async function peticionApi<T>(
  ruta: string,
  opciones: OpcionesPeticion = {},
): Promise<T> {
  const headers: HeadersInit = {};
  // En multipart el navegador/undici pone el Content-Type con su boundary.
  if (!opciones.formulario) {
    headers['Content-Type'] = 'application/json';
  }
  if (opciones.token) {
    headers.Authorization = `Bearer ${opciones.token}`;
  }

  const respuesta = await fetch(`${entorno.apiUrl}${ruta}`, {
    method: opciones.method ?? 'GET',
    headers,
    body: opciones.formulario
      ? opciones.formulario
      : opciones.body
        ? JSON.stringify(opciones.body)
        : undefined,
    cache: 'no-store',
  });

  if (!respuesta.ok) {
    const cuerpoError = (await respuesta.json().catch(() => null)) as {
      message?: string | string[];
    } | null;
    const mensaje = Array.isArray(cuerpoError?.message)
      ? cuerpoError.message.join('. ')
      : cuerpoError?.message;
    throw new ErrorApi(
      mensaje ?? `Error de API ${respuesta.status}`,
      respuesta.status,
    );
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  return respuesta.json() as Promise<T>;
}
