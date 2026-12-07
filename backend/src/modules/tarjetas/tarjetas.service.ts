import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { MazosService } from '../mazos/mazos.service';
import { CalidadRepaso } from './constants/calidades-repaso.constants';
import { ITarjetasDao, TARJETAS_DAO } from './dao/tarjetas.dao.interface';
import { CrearTarjetaDto } from './dto/crear-tarjeta.dto';
import { TarjetaRespuestaDto } from './dto/tarjeta-respuesta.dto';
import { TarjetaMapper } from './mappers/tarjeta.mapper';
import { PlanificadorRepaso } from './planificador/planificador-repaso';

const LIMITE_SESION_ESTUDIO = 20;

@Injectable()
export class TarjetasService {
  constructor(
    @Inject(TARJETAS_DAO) private readonly tarjetasDao: ITarjetasDao,
    private readonly mazosService: MazosService,
  ) {}

  async listar(
    idUsuario: string,
    idMazo: string,
  ): Promise<TarjetaRespuestaDto[]> {
    await this.mazosService.exigirMazoDeUsuario(idUsuario, idMazo);
    const ahora = new Date();
    const tarjetas = await this.tarjetasDao.listarPorMazo(idMazo);
    return tarjetas.map((t) => TarjetaMapper.aDto(t, ahora));
  }

  async listarPendientes(
    idUsuario: string,
    idMazo: string,
  ): Promise<TarjetaRespuestaDto[]> {
    await this.mazosService.exigirMazoDeUsuario(idUsuario, idMazo);
    const ahora = new Date();
    const tarjetas = await this.tarjetasDao.listarPendientes(
      idMazo,
      ahora,
      LIMITE_SESION_ESTUDIO,
    );
    return tarjetas.map((t) => TarjetaMapper.aDto(t, ahora));
  }

  async crear(
    idUsuario: string,
    idMazo: string,
    datos: CrearTarjetaDto,
  ): Promise<TarjetaRespuestaDto> {
    await this.mazosService.exigirMazoDeUsuario(idUsuario, idMazo);
    const tarjeta = await this.tarjetasDao.crear(
      idMazo,
      datos.frente,
      datos.reverso,
    );
    return TarjetaMapper.aDto(tarjeta, new Date());
  }

  async eliminar(
    idUsuario: string,
    idMazo: string,
    idTarjeta: string,
  ): Promise<void> {
    await this.mazosService.exigirMazoDeUsuario(idUsuario, idMazo);
    const eliminada = await this.tarjetasDao.eliminarDeMazo(idMazo, idTarjeta);
    if (!eliminada) {
      throw new NotFoundException('Tarjeta no encontrada');
    }
  }

  async registrarRepaso(
    idUsuario: string,
    idMazo: string,
    idTarjeta: string,
    calidad: CalidadRepaso,
  ): Promise<TarjetaRespuestaDto> {
    await this.mazosService.exigirMazoDeUsuario(idUsuario, idMazo);

    const tarjeta = await this.tarjetasDao.buscarEnMazo(idMazo, idTarjeta);
    if (!tarjeta) {
      throw new NotFoundException('Tarjeta no encontrada');
    }

    const ahora = new Date();
    const programacion = PlanificadorRepaso.calcular(tarjeta, calidad, ahora);
    const actualizada = await this.tarjetasDao.guardarProgramacion(
      idMazo,
      idTarjeta,
      programacion,
    );
    if (!actualizada) {
      throw new NotFoundException('Tarjeta no encontrada');
    }
    return TarjetaMapper.aDto(actualizada, ahora);
  }
}
