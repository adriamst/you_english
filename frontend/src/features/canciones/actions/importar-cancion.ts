'use server';

import { importarCancion } from '@/lib/api/canciones.api';
import { obtenerSesion } from '@/lib/supabase/sesion';
import { mensajeDeError } from './estado-accion-canciones';

export async function accionImportarCancion(datos: {
  idLrclib: number;
  youtubeUrlOId?: string;
}): Promise<{ idCancion?: string; error?: string }> {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  }

  try {
    const cancion = await importarCancion(sesion.tokenAcceso, {
      idLrclib: datos.idLrclib,
      youtubeUrlOId: datos.youtubeUrlOId?.trim() || undefined,
    });
    return { idCancion: cancion.id };
  } catch (error) {
    return {
      error: mensajeDeError(error, 'No se pudo importar la canción'),
    };
  }
}
