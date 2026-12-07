import { TarjetaRespuestaDto } from '../dto/tarjeta-respuesta.dto';
import { TarjetaModelo } from '../models/tarjeta.model';

const MS_DIA = 24 * 60 * 60 * 1000;

export class TarjetaMapper {
  static aDto(
    modelo: TarjetaModelo,
    ahora: Date,
    imagenUrl: string | null,
  ): TarjetaRespuestaDto {
    const restante = new Date(modelo.proximaRevision).getTime() - ahora.getTime();
    const pendiente = restante <= 0;

    return {
      id: modelo.id,
      idMazo: modelo.idMazo,
      nombre: modelo.nombre,
      significado: modelo.significado,
      imagenUrl,
      repeticiones: modelo.repeticiones,
      intervaloDias: modelo.intervaloDias,
      proximaRevision: modelo.proximaRevision,
      creadoEn: modelo.creadoEn,
      pendiente,
      diasParaRevision: pendiente ? 0 : Math.floor(restante / MS_DIA),
    };
  }
}
