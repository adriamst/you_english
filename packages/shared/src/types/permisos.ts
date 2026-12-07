export const PERMISO_VER_CONFIGURACIONES = 'configuraciones.ver';
export const PERMISO_GESTIONAR_PERMISOS = 'permisos.gestionar';

export type PermisoCatalogo = {
  codigo: string;
  descripcion: string;
};

export type RespuestaMisPermisos = {
  permisos: string[];
};

export type UsuarioConPermisos = {
  id: string;
  email: string | null;
  permisos: string[];
};

export type RespuestaAdministracionPermisos = {
  catalogo: PermisoCatalogo[];
  usuarios: UsuarioConPermisos[];
};
