'use server';

import type { CancionExterna } from '@you-english/shared';
import { buscarCancionesExternas } from '@/lib/api/canciones.api';
import { obtenerSesion } from '@/lib/supabase/sesion';
import { mensajeDeError } from './estado-accion-canciones';

export async function accionBuscarExternas(
  textoBusqueda: string,
): Promise<{ resultados?: CancionExterna[]; error?: string }> {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  }
  const q = textoBusqueda.trim();
  if (q.length < 2) {
    return { error: 'Escribe al menos 2 caracteres' };
  }
  try {
    const resultados = await buscarCancionesExternas(sesion.tokenAcceso, q);
    return { resultados };
  } catch (error) {
    return {
      error: mensajeDeError(error, 'No se pudo buscar en línea'),
    };
  }
}
