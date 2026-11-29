'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { esquemaRegistro } from '../schemas/registro.schema';
import type { EstadoAccionAutenticacion } from './iniciar-sesion';

export async function accionRegistrar(
  _previo: EstadoAccionAutenticacion,
  formData: FormData,
): Promise<EstadoAccionAutenticacion> {
  const parseado = esquemaRegistro.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!parseado.success) {
    return {
      error: parseado.error.issues[0]?.message ?? 'Datos inválidos',
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parseado.data.email,
    password: parseado.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect('/dashboard');
}
