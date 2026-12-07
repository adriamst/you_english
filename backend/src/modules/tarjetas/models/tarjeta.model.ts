export class TarjetaModelo {
  constructor(
    public readonly id: string,
    public readonly idMazo: string,
    public readonly frente: string,
    public readonly reverso: string,
    public readonly facilidad: number,
    public readonly intervaloDias: number,
    public readonly repeticiones: number,
    public readonly proximaRevision: string,
    public readonly creadoEn: string,
  ) {}
}
