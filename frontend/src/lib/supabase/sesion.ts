import { cache } from 'react';
import { createClient } from './server';

export type DatosSesion = {
  tokenAcceso: string;
  idUsuario: string;
  email: string | null;
};

/**
 * Sesión del usuario actual (una sola lectura por petición).
 * El token se reenvía a Nest, que lo valida con el JWT secret.
 */
export const obtenerSesion = cache(async (): Promise<DatosSesion | null> => {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return null;
  }

  return {
    tokenAcceso: session.access_token,
    idUsuario: session.user.id,
    email: session.user.email ?? null,
  };
});
