import { z } from 'zod';

export const esquemaActualizarPermisos = z.object({
  idUsuario: z.string().uuid('Usuario inválido'),
  permisos: z.array(z.string().min(1)).max(100, 'Demasiados permisos'),
});

export type DatosActualizarPermisos = z.infer<typeof esquemaActualizarPermisos>;
