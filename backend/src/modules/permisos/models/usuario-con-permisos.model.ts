export class UsuarioConPermisosModelo {
  constructor(
    public readonly id: string,
    public readonly email: string | null,
    public readonly permisos: string[],
  ) {}
}
