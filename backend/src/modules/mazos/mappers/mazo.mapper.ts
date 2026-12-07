import {
  MazoRespuestaDto,
  MazoResumenRespuestaDto,
} from '../dto/mazo-respuesta.dto';
import { MazoResumenModelo } from '../models/mazo-resumen.model';
import { MazoModelo } from '../models/mazo.model';

export class MazoMapper {
  static aDto(modelo: MazoModelo): MazoRespuestaDto {
    return {
      id: modelo.id,
      nombre: modelo.nombre,
      descripcion: modelo.descripcion,
      creadoEn: modelo.creadoEn,
    };
  }

  static aResumenDto(resumen: MazoResumenModelo): MazoResumenRespuestaDto {
    return {
      ...MazoMapper.aDto(resumen.mazo),
      totalTarjetas: resumen.totalTarjetas,
      pendientes: resumen.pendientes,
    };
  }
}
