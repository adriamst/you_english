import { z } from 'zod';

export const esquemaInicioSesion = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

export type DatosInicioSesion = z.infer<typeof esquemaInicioSesion>;
