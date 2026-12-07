import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PERMISO_GESTIONAR_PERMISOS } from './constants/permisos.constants';
import { IPermisosDao, PERMISOS_DAO } from './dao/permisos.dao.interface';
import {
  AdministracionPermisosRespuestaDto,
  MisPermisosRespuestaDto,
  UsuarioPermisosRespuestaDto,
} from './dto/permisos-respuesta.dto';
import { PermisoMapper } from './mappers/permiso.mapper';
import { UsuarioConPermisosModelo } from './models/usuario-con-permisos.model';

@Injectable()
export class PermisosService {
  constructor(
    @Inject(PERMISOS_DAO) private readonly permisosDao: IPermisosDao,
  ) {}

  async obtenerMisPermisos(idUsuario: string): Promise<MisPermisosRespuestaDto> {
    const codigos = await this.permisosDao.obtenerCodigosPorUsuario(idUsuario);
    return PermisoMapper.aMisPermisosDto(codigos);
  }

  async tienePermisos(
    idUsuario: string,
    requeridos: string[],
  ): Promise<boolean> {
    const codigos = await this.permisosDao.obtenerCodigosPorUsuario(idUsuario);
    return requeridos.every((requerido) => codigos.includes(requerido));
  }

  async obtenerAdministracion(): Promise<AdministracionPermisosRespuestaDto> {
    const [catalogo, usuarios] = await Promise.all([
      this.permisosDao.listarCatalogo(),
      this.permisosDao.listarUsuariosConPermisos(),
    ]);
    return PermisoMapper.aAdministracionDto(catalogo, usuarios);
  }

  async actualizarPermisosDeUsuario(
    idActor: string,
    idObjetivo: string,
    permisosSolicitados: string[],
  ): Promise<UsuarioPermisosRespuestaDto> {
    const codigos = [...new Set(permisosSolicitados)];

    const catalogo = await this.permisosDao.listarCatalogo();
    const codigosValidos = new Set(catalogo.map((p) => p.codigo));
    const desconocidos = codigos.filter((c) => !codigosValidos.has(c));
    if (desconocidos.length > 0) {
      throw new BadRequestException(
        `Permisos desconocidos: ${desconocidos.join(', ')}`,
      );
    }

    if (
      idActor === idObjetivo &&
      !codigos.includes(PERMISO_GESTIONAR_PERMISOS)
    ) {
      throw new BadRequestException(
        'No puedes quitarte a ti mismo el permiso de gestionar permisos',
      );
    }

    const perfil = await this.permisosDao.buscarPerfil(idObjetivo);
    if (!perfil) {
      throw new NotFoundException('Usuario no encontrado');
    }

    await this.permisosDao.reemplazarPermisosDeUsuario(idObjetivo, codigos);

    return PermisoMapper.aUsuarioPermisosDto(
      new UsuarioConPermisosModelo(perfil.id, perfil.email, [...codigos].sort()),
    );
  }
}
