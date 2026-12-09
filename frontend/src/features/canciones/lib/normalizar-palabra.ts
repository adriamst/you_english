/** Comparación de tipado: minúsculas y sin puntuación. */
export function normalizarPalabra(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9']/g, '');
}
