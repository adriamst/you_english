'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { eliminarTarjeta } from '@/lib/api/tarjetas.api';
import { obtenerSesion } from '@/lib/supabase/sesion';
import { esquemaEliminarTarjeta } from '../schemas/tarjeta.schema';

export async function accionEliminarTarjeta(formData: FormData): Promise<void> {
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect('/login');
  }

  const parseado = esquemaEliminarTarjeta.safeParse({
    idMazo: formData.get('idMazo'),
    idTarjeta: formData.get('idTarjeta'),
  });
  if (!parseado.success) {
    throw new Error('Datos inválidos');
  }

  const { idMazo, idTarjeta } = parseado.data;
  await eliminarTarjeta(sesion.tokenAcceso, idMazo, idTarjeta);

  revalidatePath(`/tarjetas/${idMazo}`);
  revalidatePath('/tarjetas');
}
