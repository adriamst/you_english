import {
  CancionPartidaRespuestaDto,
  CancionResumenRespuestaDto,
  ResultadoCancionRespuestaDto,
} from '../dto/cancion-respuesta.dto';
import { CancionModelo } from '../models/cancion.model';
import { LetraCancionModelo } from '../models/letra-cancion.model';
import { ResultadoCancionModelo } from '../models/resultado-cancion.model';
import { DificultadCancion } from '../constants/dificultades-cancion.constants';

export class CancionMapper {
  static aResumenDto(modelo: CancionModelo): CancionResumenRespuestaDto {
    return {
      id: modelo.id,
      titulo: modelo.titulo,
      artista: modelo.artista,
      youtubeId: modelo.youtubeId,
      idioma: modelo.idioma,
    };
  }

  static aPartidaDto(
    modelo: CancionModelo,
    dificultad: DificultadCancion,
    letra: LetraCancionModelo,
    totalHuecos: number,
  ): CancionPartidaRespuestaDto {
    return {
      ...CancionMapper.aResumenDto(modelo),
      dificultad,
      letra,
      totalHuecos,
    };
  }

  static aResultadoDto(
    modelo: ResultadoCancionModelo,
  ): ResultadoCancionRespuestaDto {
    return {
      id: modelo.id,
      idCancion: modelo.idCancion,
      dificultad: modelo.dificultad,
      puntuacion: modelo.puntuacion,
      aciertos: modelo.aciertos,
      fallos: modelo.fallos,
      completada: modelo.completada,
      creadoEn: modelo.creadoEn,
    };
  }
}
