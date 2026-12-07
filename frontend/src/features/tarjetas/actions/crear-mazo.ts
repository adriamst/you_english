'use server';

import { revalidatePath } from 'next/cache';
import { crearMazo } from '@/lib/api/mazos.api';
import { obtenerSesion } from '@/lib/supabase/sesion';
import { esquemaCrearMazo } from '../schemas/mazo.schema';
import { mensajeDeError, type EstadoAccionTarjetas } from './estado-accion-tarjetas';

export async function accionCrearMazo(
  _previo: EstadoAccionTarjetas,
  formData: FormData,
): Promise<EstadoAccionTarjetas> {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  }

  const parseado = esquemaCrearMazo.safeParse({
    nombre: formData.get('nombre'),
    descripcion: formData.get('descripcion') || undefined,
  });
  if (!parseado.success) {
    return { error: parseado.error.issues[0]?.message ?? 'Datos inválidos' };
  }

  try {
    await crearMazo(sesion.tokenAcceso, {
      nombre: parseado.data.nombre,
      descripcion: parseado.data.descripcion || undefined,
    });
  } catch (error) {
    return { error: mensajeDeError(error, 'No se pudo crear el tema') };
  }

  revalidatePath('/tarjetas');
  return { success: 'Tema creado' };
}
