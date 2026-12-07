export type CalidadRepaso = 'otra_vez' | 'dificil' | 'bien' | 'facil';

export type Mazo = {
  id: string;
  nombre: string;
  descripcion: string | null;
  creadoEn: string;
};

export type MazoResumen = Mazo & {
  totalTarjetas: number;
  pendientes: number;
};

export type Tarjeta = {
  id: string;
  idMazo: string;
  frente: string;
  reverso: string;
  repeticiones: number;
  intervaloDias: number;
  proximaRevision: string;
  creadoEn: string;
  /** Lo calcula el servidor: ¿toca repasarla ya? */
  pendiente: boolean;
  /** Días completos hasta el próximo repaso (0 si es pendiente o vuelve hoy). */
  diasParaRevision: number;
};
