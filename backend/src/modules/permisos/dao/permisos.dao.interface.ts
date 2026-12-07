import { PerfilBasicoModelo } from '../models/perfil-basico.model';
import { PermisoModelo } from '../models/permiso.model';
import { UsuarioConPermisosModelo } from '../models/usuario-con-permisos.model';

export const PERMISOS_DAO = Symbol('PERMISOS_DAO');

export interface IPermisosDao {
  obtenerCodigosPorUsuario(idUsuario: string): Promise<string[]>;
  listarCatalogo(): Promise<PermisoModelo[]>;
  listarUsuariosConPermisos(): Promise<UsuarioConPermisosModelo[]>;
  buscarPerfil(idUsuario: string): Promise<PerfilBasicoModelo | null>;
  reemplazarPermisosDeUsuario(
    idUsuario: string,
    codigos: string[],
  ): Promise<void>;
}
