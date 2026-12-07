import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { MazoRespuestaDto } from '../mazos/dto/mazo-respuesta.dto';
import { MazosService } from '../mazos/mazos.service';
import { DatosNuevaTarjetaModelo } from '../tarjetas/models/datos-nueva-tarjeta.model';
import { TarjetasService } from '../tarjetas/tarjetas.service';
import { CATALOGO_EJEMPLOS } from './constants/catalogo-ejemplos.constants';
import { TemaEjemploRespuestaDto } from './dto/tema-ejemplo-respuesta.dto';
import { TemaEjemploMapper } from './mappers/tema-ejemplo.mapper';

@Injectable()
export class EjemplosService {
  constructor(
    private readonly mazosService: MazosService,
    private readonly tarjetasService: TarjetasService,
  ) {}

  async listar(idUsuario: string): Promise<TemaEjemploRespuestaDto[]> {
    const nombres = await this.nombresDeTemasDelUsuario(idUsuario);
    return CATALOGO_EJEMPLOS.map((tema) =>
      TemaEjemploMapper.aDto(tema, nombres.has(tema.nombre.toLowerCase())),
    );
  }

  /** Crea un tema del usuario con las tarjetas del ejemplo indicado. */
  async importar(idUsuario: string, clave: string): Promise<MazoRespuestaDto> {
    const tema = CATALOGO_EJEMPLOS.find((t) => t.clave === clave);
    if (!tema) {
      throw new NotFoundException('Ese tema de ejemplo no existe');
    }

    const nombres = await this.nombresDeTemasDelUsuario(idUsuario);
    if (nombres.has(tema.nombre.toLowerCase())) {
      throw new ConflictException(`Ya tienes un tema llamado «${tema.nombre}»`);
    }

    const mazo = await this.mazosService.crear(idUsuario, {
      nombre: tema.nombre,
      descripcion: tema.descripcion,
    });

    try {
      await this.tarjetasService.crearDesdeCatalogo(
        idUsuario,
        mazo.id,
        tema.tarjetas.map(
          (t) =>
            new DatosNuevaTarjetaModelo(t.nombre, t.significado, tema.rutaImagen(t)),
        ),
      );
    } catch (error) {
      // No dejar un tema vacío a medias si falló la creación de las tarjetas.
      await this.mazosService.eliminar(idUsuario, mazo.id).catch(() => undefined);
      throw error;
    }
    return mazo;
  }

  private async nombresDeTemasDelUsuario(
    idUsuario: string,
  ): Promise<Set<string>> {
    const existentes = await this.mazosService.listar(idUsuario);
    return new Set(existentes.map((m) => m.nombre.trim().toLowerCase()));
  }
}
