export class PermisoRespuestaDto {
  codigo!: string;
  descripcion!: string;
}

export class MisPermisosRespuestaDto {
  permisos!: string[];
}

export class UsuarioPermisosRespuestaDto {
  id!: string;
  email!: string | null;
  permisos!: string[];
}

export class AdministracionPermisosRespuestaDto {
  catalogo!: PermisoRespuestaDto[];
  usuarios!: UsuarioPermisosRespuestaDto[];
}
