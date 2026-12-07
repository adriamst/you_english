import { z } from 'zod';

/** Debe coincidir con el límite del backend (Vercel admite 4,5 MB por petición). */
export const TAMANO_MAXIMO_FOTO_BYTES = 4 * 1024 * 1024;

export const esquemaCrearTarjeta = z.object({
  idMazo: z.string().uuid('Tema inválido'),
  nombre: z
    .string()
    .trim()
    .min(1, 'Escribe el nombre de la tarjeta')
    .max(80, 'El nombre admite máximo 80 caracteres'),
  significado: z
    .string()
    .trim()
    .max(300, 'El significado admite máximo 300 caracteres')
    .optional(),
  imagen: z
    .instanceof(File, { message: 'Elige una foto para la tarjeta' })
    .refine((archivo) => archivo.size > 0, 'Elige una foto para la tarjeta')
    .refine(
      (archivo) => archivo.size <= TAMANO_MAXIMO_FOTO_BYTES,
      'La foto pesa demasiado (máximo 4 MB)',
    )
    .refine(
      (archivo) => archivo.type.startsWith('image/'),
      'El archivo elegido no es una imagen',
    ),
});

export const esquemaEliminarTarjeta = z.object({
  idMazo: z.string().uuid('Tema inválido'),
  idTarjeta: z.string().uuid('Tarjeta inválida'),
});

export const esquemaRegistrarRepaso = z.object({
  idMazo: z.string().uuid('Tema inválido'),
  idTarjeta: z.string().uuid('Tarjeta inválida'),
  calidad: z.enum(['otra_vez', 'dificil', 'bien', 'facil']),
});
