import { TemaEjemploRespuestaDto } from '../dto/tema-ejemplo-respuesta.dto';
import { TemaEjemploModelo } from '../models/tema-ejemplo.model';

export class TemaEjemploMapper {
  static aDto(
    modelo: TemaEjemploModelo,
    yaAgregado: boolean,
  ): TemaEjemploRespuestaDto {
    return {
      clave: modelo.clave,
      nombre: modelo.nombre,
      descripcion: modelo.descripcion,
      totalTarjetas: modelo.tarjetas.length,
      imagenPortada: modelo.rutaImagen(modelo.tarjetas[0]),
      yaAgregado,
    };
  }
}
