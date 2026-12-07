export class TarjetaRespuestaDto {
  id!: string;
  idMazo!: string;
  frente!: string;
  reverso!: string;
  repeticiones!: number;
  intervaloDias!: number;
  proximaRevision!: string;
  creadoEn!: string;
  /** Calculado en el servidor con su reloj: ¿toca repasarla ya? */
  pendiente!: boolean;
  /** Días completos hasta el próximo repaso (0 si es pendiente o vuelve hoy). */
  diasParaRevision!: number;
}
