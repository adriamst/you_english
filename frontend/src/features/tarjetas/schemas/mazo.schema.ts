import { z } from 'zod';

export const esquemaCrearMazo = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, 'Escribe un nombre para el tema')
    .max(80, 'El nombre admite máximo 80 caracteres'),
  descripcion: z
    .string()
    .trim()
    .max(300, 'La descripción admite máximo 300 caracteres')
    .optional(),
});

export const esquemaIdMazo = z.object({
  idMazo: z.string().uuid('Tema inválido'),
});

export const esquemaImportarEjemplo = z.object({
  clave: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/, 'Tema de ejemplo inválido'),
});
