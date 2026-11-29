'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { esquemaInicioSesion } from '../schemas/inicio-sesion.schema';

export type EstadoAccionAutenticacion = {
  error?: string;
  success?: string;
};

export async function accionIniciarSesion(
  _previo: EstadoAccionAutenticacion,
  formData: FormData,
): Promise<EstadoAccionAutenticacion> {
  const parseado = esquemaInicioSesion.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parseado.success) {
    return {
      error: parseado.error.issues[0]?.message ?? 'Datos inválidos',
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parseado.data);

  if (error) {
    return { error: error.message };
  }

  redirect('/dashboard');
}
