export const DIFICULTADES_CANCION = [
  'principiante',
  'intermedio',
  'avanzado',
  'experto',
] as const;

export type DificultadCancion = (typeof DIFICULTADES_CANCION)[number];

/** Porcentaje de palabras que se convierten en hueco. */
export const PORCENTAJE_HUECOS: Record<DificultadCancion, number> = {
  principiante: 0.1,
  intermedio: 0.25,
  avanzado: 0.5,
  experto: 1,
};
