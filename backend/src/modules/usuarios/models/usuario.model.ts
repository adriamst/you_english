export class UsuarioModelo {
  constructor(
    public readonly id: string,
    public readonly email: string | null,
    public readonly creadoEn: string | null,
  ) {}
}
