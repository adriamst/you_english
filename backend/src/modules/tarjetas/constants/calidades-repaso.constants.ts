export const CALIDADES_REPASO = ['otra_vez', 'dificil', 'bien', 'facil'] as const;

export type CalidadRepaso = (typeof CALIDADES_REPASO)[number];
