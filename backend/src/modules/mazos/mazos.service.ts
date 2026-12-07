import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IMazosDao, MAZOS_DAO } from './dao/mazos.dao.interface';
import { CrearMazoDto } from './dto/crear-mazo.dto';
import {
  MazoRespuestaDto,
  MazoResumenRespuestaDto,
} from './dto/mazo-respuesta.dto';
import { MazoMapper } from './mappers/mazo.mapper';
import { MazoModelo } from './models/mazo.model';

@Injectable()
export class MazosService {
  constructor(@Inject(MAZOS_DAO) private readonly mazosDao: IMazosDao) {}

  async listar(idUsuario: string): Promise<MazoResumenRespuestaDto[]> {
    const resumenes =
      await this.mazosDao.listarConResumenPorUsuario(idUsuario);
    return resumenes.map((r) => MazoMapper.aResumenDto(r));
  }

  async obtener(idUsuario: string, idMazo: string): Promise<MazoRespuestaDto> {
    return MazoMapper.aDto(await this.exigirMazoDeUsuario(idUsuario, idMazo));
  }

  async crear(
    idUsuario: string,
    datos: CrearMazoDto,
  ): Promise<MazoRespuestaDto> {
    const mazo = await this.mazosDao.crear(
      idUsuario,
      datos.nombre,
      datos.descripcion ? datos.descripcion : null,
    );
    return MazoMapper.aDto(mazo);
  }

  async eliminar(idUsuario: string, idMazo: string): Promise<void> {
    const eliminado = await this.mazosDao.eliminarDeUsuario(idUsuario, idMazo);
    if (!eliminado) {
      throw new NotFoundException('Mazo no encontrado');
    }
  }

  /** Úsalo desde otros módulos para comprobar que el mazo es del usuario. */
  async exigirMazoDeUsuario(
    idUsuario: string,
    idMazo: string,
  ): Promise<MazoModelo> {
    const mazo = await this.mazosDao.buscarDeUsuario(idUsuario, idMazo);
    if (!mazo) {
      throw new NotFoundException('Mazo no encontrado');
    }
    return mazo;
  }
}
