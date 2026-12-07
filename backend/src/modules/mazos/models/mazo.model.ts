export class MazoModelo {
  constructor(
    public readonly id: string,
    public readonly idPerfil: string,
    public readonly nombre: string,
    public readonly descripcion: string | null,
    public readonly creadoEn: string,
  ) {}
}
