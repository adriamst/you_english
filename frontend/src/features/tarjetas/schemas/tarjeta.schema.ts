import { z } from 'zod';

export const esquemaCrearTarjeta = z.object({
  idMazo: z.string().uuid('Mazo inválido'),
  frente: z
    .string()
    .trim()
    .min(1, 'Escribe el frente de la tarjeta')
    .max(1000, 'El frente admite máximo 1000 caracteres'),
  reverso: z
    .string()
    .trim()
    .min(1, 'Escribe el reverso de la tarjeta')
    .max(1000, 'El reverso admite máximo 1000 caracteres'),
});

export const esquemaEliminarTarjeta = z.object({
  idMazo: z.string().uuid('Mazo inválido'),
  idTarjeta: z.string().uuid('Tarjeta inválida'),
});

export const esquemaRegistrarRepaso = z.object({
  idMazo: z.string().uuid('Mazo inválido'),
  idTarjeta: z.string().uuid('Tarjeta inválida'),
  calidad: z.enum(['otra_vez', 'dificil', 'bien', 'facil']),
});
