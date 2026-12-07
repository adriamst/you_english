'use server';

import { revalidatePath } from 'next/cache';
import { crearTarjeta } from '@/lib/api/tarjetas.api';
import { obtenerSesion } from '@/lib/supabase/sesion';
import { esquemaCrearTarjeta } from '../schemas/tarjeta.schema';
import { mensajeDeError, type EstadoAccionTarjetas } from './estado-accion-tarjetas';

export async function accionCrearTarjeta(
  _previo: EstadoAccionTarjetas,
  formData: FormData,
): Promise<EstadoAccionTarjetas> {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  }

  const parseado = esquemaCrearTarjeta.safeParse({
    idMazo: formData.get('idMazo'),
    nombre: formData.get('nombre'),
    significado: formData.get('significado') || undefined,
    imagen: formData.get('imagen'),
  });
  if (!parseado.success) {
    return { error: parseado.error.issues[0]?.message ?? 'Datos inválidos' };
  }

  const { idMazo, nombre, significado, imagen } = parseado.data;

  try {
    await crearTarjeta(sesion.tokenAcceso, idMazo, {
      nombre,
      significado: significado || undefined,
      imagen,
    });
  } catch (error) {
    return { error: mensajeDeError(error, 'No se pudo crear la tarjeta') };
  }

  revalidatePath(`/tarjetas/${idMazo}`);
  revalidatePath('/tarjetas');
  return { success: 'Tarjeta agregada' };
}
