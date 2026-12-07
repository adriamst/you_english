/** Estado de repetición espaciada de una tarjeta. */
export class ProgramacionTarjetaModelo {
  constructor(
    public readonly facilidad: number,
    public readonly intervaloDias: number,
    public readonly repeticiones: number,
    public readonly proximaRevision: Date,
  ) {}
}
