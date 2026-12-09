import { z } from 'zod';

export const DIFICULTADES = [
  'principiante',
  'intermedio',
  'avanzado',
  'experto',
] as const;

export const esquemaDificultad = z.enum(DIFICULTADES);

export const esquemaGuardarResultado = z.object({
  idCancion: z.string().uuid(),
  dificultad: esquemaDificultad,
  puntuacion: z.number().int(),
  aciertos: z.number().int().min(0),
  fallos: z.number().int().min(0),
  completada: z.boolean(),
});
