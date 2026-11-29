import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IUsuariosDao, USUARIOS_DAO } from './dao/usuarios.dao.interface';
import { YoRespuestaDto } from './dto/yo-respuesta.dto';
import { UsuarioMapper } from './mappers/usuario.mapper';

@Injectable()
export class UsuariosService {
  constructor(
    @Inject(USUARIOS_DAO) private readonly usuariosDao: IUsuariosDao,
  ) {}

  async obtenerYo(idUsuario: string): Promise<YoRespuestaDto> {
    const usuario = await this.usuariosDao.buscarPorId(idUsuario);
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return UsuarioMapper.aYoDto(usuario);
  }
}
