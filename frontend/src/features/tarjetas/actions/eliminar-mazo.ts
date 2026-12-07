'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { eliminarMazo } from '@/lib/api/mazos.api';
import { obtenerSesion } from '@/lib/supabase/sesion';
import { esquemaIdMazo } from '../schemas/mazo.schema';

export async function accionEliminarMazo(formData: FormData): Promise<void> {
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect('/login');
  }

  const parseado = esquemaIdMazo.safeParse({ idMazo: formData.get('idMazo') });
  if (!parseado.success) {
    throw new Error('Tema inválido');
  }

  await eliminarMazo(sesion.tokenAcceso, parseado.data.idMazo);

  revalidatePath('/tarjetas');
  redirect('/tarjetas');
}
