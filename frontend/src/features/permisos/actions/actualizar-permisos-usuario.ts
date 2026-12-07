'use server';

import { revalidatePath } from 'next/cache';
import { actualizarPermisosDeUsuario } from '@/lib/api/permisos.api';
import { createClient } from '@/lib/supabase/server';
import { esquemaActualizarPermisos } from '../schemas/actualizar-permisos.schema';

export type EstadoAccionPermisos = {
  error?: string;
  success?: string;
};

export async function accionActualizarPermisosUsuario(
  _previo: EstadoAccionPermisos,
  formData: FormData,
): Promise<EstadoAccionPermisos> {
  const parseado = esquemaActualizarPermisos.safeParse({
    idUsuario: formData.get('idUsuario'),
    permisos: formData.getAll('permisos').map(String),
  });

  if (!parseado.success) {
    return { error: parseado.error.issues[0]?.message ?? 'Datos inválidos' };
  }

  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  }

  try {
    await actualizarPermisosDeUsuario(
      session.access_token,
      parseado.data.idUsuario,
      parseado.data.permisos,
    );
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : 'No se pudieron guardar los permisos',
    };
  }

  revalidatePath('/configuraciones');
  return { success: 'Permisos guardados' };
}
