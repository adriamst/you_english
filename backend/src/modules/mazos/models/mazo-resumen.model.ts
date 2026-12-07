import { MazoModelo } from './mazo.model';

export class MazoResumenModelo {
  constructor(
    public readonly mazo: MazoModelo,
    public readonly totalTarjetas: number,
    public readonly pendientes: number,
  ) {}
}
