import {
  AdministracionPermisosRespuestaDto,
  MisPermisosRespuestaDto,
  PermisoRespuestaDto,
  UsuarioPermisosRespuestaDto,
} from '../dto/permisos-respuesta.dto';
import { PermisoModelo } from '../models/permiso.model';
import { UsuarioConPermisosModelo } from '../models/usuario-con-permisos.model';

export class PermisoMapper {
  static aPermisoDto(modelo: PermisoModelo): PermisoRespuestaDto {
    return { codigo: modelo.codigo, descripcion: modelo.descripcion };
  }

  static aMisPermisosDto(codigos: string[]): MisPermisosRespuestaDto {
    return { permisos: [...codigos].sort() };
  }

  static aUsuarioPermisosDto(
    modelo: UsuarioConPermisosModelo,
  ): UsuarioPermisosRespuestaDto {
    return { id: modelo.id, email: modelo.email, permisos: modelo.permisos };
  }

  static aAdministracionDto(
    catalogo: PermisoModelo[],
    usuarios: UsuarioConPermisosModelo[],
  ): AdministracionPermisosRespuestaDto {
    return {
      catalogo: catalogo.map((p) => PermisoMapper.aPermisoDto(p)),
      usuarios: usuarios.map((u) => PermisoMapper.aUsuarioPermisosDto(u)),
    };
  }
}
