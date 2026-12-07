import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { MazosService } from '../mazos/mazos.service';
import { CalidadRepaso } from './constants/calidades-repaso.constants';
import {
  IImagenesTarjetasDao,
  IMAGENES_TARJETAS_DAO,
} from './dao/imagenes-tarjetas.dao.interface';
import { ITarjetasDao, TARJETAS_DAO } from './dao/tarjetas.dao.interface';
import { ProcesadorImagenTarjeta, TAMANO_MAXIMO_IMAGEN_BYTES } from './imagenes/procesador-imagen-tarjeta';
import { ArchivoImagenEntrante } from './models/archivo-imagen-entrante.model';
import { CrearTarjetaDto } from './dto/crear-tarjeta.dto';
import { TarjetaRespuestaDto } from './dto/tarjeta-respuesta.dto';
import { TarjetaMapper } from './mappers/tarjeta.mapper';
import { DatosNuevaTarjetaModelo } from './models/datos-nueva-tarjeta.model';
import { TarjetaModelo } from './models/tarjeta.model';
import { PlanificadorRepaso } from './planificador/planificador-repaso';

const LIMITE_SESION_ESTUDIO = 20;

@Injectable()
export class TarjetasService {
  constructor(
    @Inject(TARJETAS_DAO) private readonly tarjetasDao: ITarjetasDao,
    @Inject(IMAGENES_TARJETAS_DAO)
    private readonly imagenesDao: IImagenesTarjetasDao,
    private readonly procesadorImagen: ProcesadorImagenTarjeta,
    private readonly mazosService: MazosService,
  ) {}

  async listar(
    idUsuario: string,
    idMazo: string,
  ): Promise<TarjetaRespuestaDto[]> {
    await this.mazosService.exigirMazoDeUsuario(idUsuario, idMazo);
    const tarjetas = await this.tarjetasDao.listarPorMazo(idMazo);
    return this.aDtos(tarjetas, new Date());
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
    return this.aDtos(tarjetas, ahora);
  }

  async crear(
    idUsuario: string,
    idMazo: string,
    datos: CrearTarjetaDto,
    archivo: ArchivoImagenEntrante | undefined,
  ): Promise<TarjetaRespuestaDto> {
    await this.mazosService.exigirMazoDeUsuario(idUsuario, idMazo);

    if (!archivo || archivo.size === 0) {
      throw new BadRequestException('La foto es obligatoria');
    }
    if (archivo.size > TAMANO_MAXIMO_IMAGEN_BYTES) {
      throw new BadRequestException('La foto pesa demasiado (máximo 4 MB)');
    }

    // Valida el contenido real, reduce y convierte a JPEG.
    const jpeg = await this.procesadorImagen.procesar(archivo.buffer);
    const imagenRuta = `${idUsuario}/${randomUUID()}.jpg`;
    await this.imagenesDao.subir(imagenRuta, jpeg);

    try {
      const tarjeta = await this.tarjetasDao.crear(
        idMazo,
        new DatosNuevaTarjetaModelo(
          datos.nombre,
          datos.significado ? datos.significado : null,
          imagenRuta,
        ),
      );
      return (await this.aDtos([tarjeta], new Date()))[0];
    } catch (error) {
      // No dejar una foto huérfana si falló el guardado de la tarjeta.
      await this.imagenesDao.eliminar([imagenRuta]);
      throw error;
    }
  }

  /**
   * Crea varias tarjetas de una vez a partir de un catálogo interno
   * (temas de ejemplo). Las rutas de foto son estáticas, no del usuario.
   */
  async crearDesdeCatalogo(
    idUsuario: string,
    idMazo: string,
    tarjetas: DatosNuevaTarjetaModelo[],
  ): Promise<number> {
    await this.mazosService.exigirMazoDeUsuario(idUsuario, idMazo);
    const creadas = await this.tarjetasDao.crearVarias(idMazo, tarjetas);
    return creadas.length;
  }

  async eliminar(
    idUsuario: string,
    idMazo: string,
    idTarjeta: string,
  ): Promise<void> {
    await this.mazosService.exigirMazoDeUsuario(idUsuario, idMazo);

    const tarjeta = await this.tarjetasDao.buscarEnMazo(idMazo, idTarjeta);
    if (!tarjeta) {
      throw new NotFoundException('Tarjeta no encontrada');
    }
    const eliminada = await this.tarjetasDao.eliminarDeMazo(idMazo, idTarjeta);
    if (!eliminada) {
      throw new NotFoundException('Tarjeta no encontrada');
    }
    if (tarjeta.imagenRuta) {
      await this.imagenesDao.eliminar([tarjeta.imagenRuta]);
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
    return (await this.aDtos([actualizada], ahora))[0];
  }

  /** Convierte modelos en DTO resolviendo las URLs de las fotos en un solo lote. */
  private async aDtos(
    tarjetas: TarjetaModelo[],
    ahora: Date,
  ): Promise<TarjetaRespuestaDto[]> {
    const rutas = tarjetas
      .map((t) => t.imagenRuta)
      .filter((ruta): ruta is string => ruta !== null);
    const urls = await this.imagenesDao.resolverUrls(rutas);
    return tarjetas.map((t) =>
      TarjetaMapper.aDto(t, ahora, t.imagenRuta ? (urls.get(t.imagenRuta) ?? null) : null),
    );
  }
}
