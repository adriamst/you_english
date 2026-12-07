'use server';

import { revalidatePath } from 'next/cache';
import { importarTemaEjemplo } from '@/lib/api/ejemplos.api';
import { obtenerSesion } from '@/lib/supabase/sesion';
import { esquemaImportarEjemplo } from '../schemas/mazo.schema';
import { mensajeDeError, type EstadoAccionTarjetas } from './estado-accion-tarjetas';

export async function accionImportarEjemplo(
  _previo: EstadoAccionTarjetas,
  formData: FormData,
): Promise<EstadoAccionTarjetas> {
  const sesion = await obtenerSesion();
  if (!sesion) {
    return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  }

  const parseado = esquemaImportarEjemplo.safeParse({
    clave: formData.get('clave'),
  });
  if (!parseado.success) {
    return { error: parseado.error.issues[0]?.message ?? 'Datos inválidos' };
  }

  try {
    await importarTemaEjemplo(sesion.tokenAcceso, parseado.data.clave);
  } catch (error) {
    return { error: mensajeDeError(error, 'No se pudo agregar el tema de ejemplo') };
  }

  revalidatePath('/tarjetas');
  return { success: 'Tema agregado' };
}
