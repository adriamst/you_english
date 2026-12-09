'use server';

import type { DificultadCancion } from '@you-english/shared';
import { guardarResultadoCancion } from '@/lib/api/canciones.api';
import { obtenerSesion } from '@/lib/supabase/sesion';
import { esquemaGuardarResultado } from '../schemas/cancion.schema';
import {
  mensajeDeError,
  type EstadoAccionCanciones,
} from './estado-accion-canciones';

export async function accionGuardarResultadoCancion(datos: {
  idCancion: string;
  dificultad: DificultadCancion;
  puntuacion: number;
  aciertos: number;
  fallos: number;
  completada: boolean;
}): Promise<EstadoAccionCanciones> {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  }

  const parseado = esquemaGuardarResultado.safeParse(datos);
  if (!parseado.success) {
    return { error: parseado.error.issues[0]?.message ?? 'Datos inválidos' };
  }

  try {
    await guardarResultadoCancion(
      sesion.tokenAcceso,
      parseado.data.idCancion,
      {
        dificultad: parseado.data.dificultad,
        puntuacion: parseado.data.puntuacion,
        aciertos: parseado.data.aciertos,
        fallos: parseado.data.fallos,
        completada: parseado.data.completada,
      },
    );
  } catch (error) {
    return {
      error: mensajeDeError(error, 'No se pudo guardar el resultado'),
    };
  }

  return { success: 'ok' };
}
