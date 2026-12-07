'use server';

import type { CalidadRepaso } from '@you-english/shared';
import { registrarRepaso } from '@/lib/api/tarjetas.api';
import { obtenerSesion } from '@/lib/supabase/sesion';
import { esquemaRegistrarRepaso } from '../schemas/tarjeta.schema';
import { mensajeDeError, type EstadoAccionTarjetas } from './estado-accion-tarjetas';

/** Se llama desde la sesión de estudio (no es un <form>), por eso recibe argumentos. */
export async function accionRegistrarRepaso(
  idMazo: string,
  idTarjeta: string,
  calidad: CalidadRepaso,
): Promise<EstadoAccionTarjetas> {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  }

  const parseado = esquemaRegistrarRepaso.safeParse({
    idMazo,
    idTarjeta,
    calidad,
  });
  if (!parseado.success) {
    return { error: parseado.error.issues[0]?.message ?? 'Datos inválidos' };
  }

  try {
    await registrarRepaso(
      sesion.tokenAcceso,
      parseado.data.idMazo,
      parseado.data.idTarjeta,
      parseado.data.calidad,
    );
  } catch (error) {
    return { error: mensajeDeError(error, 'No se pudo guardar el repaso') };
  }

  return { success: 'ok' };
}
