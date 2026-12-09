import { DificultadCancion } from '../constants/dificultades-cancion.constants';
import { LetraCancionModelo } from '../models/letra-cancion.model';

export class CancionResumenRespuestaDto {
  id!: string;
  titulo!: string;
  artista!: string;
  youtubeId!: string;
  idioma!: string;
}

export class CancionPartidaRespuestaDto extends CancionResumenRespuestaDto {
  dificultad!: DificultadCancion;
  letra!: LetraCancionModelo;
  totalHuecos!: number;
}

export class ResultadoCancionRespuestaDto {
  id!: string;
  idCancion!: string;
  dificultad!: DificultadCancion;
  puntuacion!: number;
  aciertos!: number;
  fallos!: number;
  completada!: boolean;
  creadoEn!: string;
}
