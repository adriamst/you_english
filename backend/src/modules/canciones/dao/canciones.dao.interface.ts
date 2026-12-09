import { DificultadCancion } from '../constants/dificultades-cancion.constants';
import { CancionModelo } from '../models/cancion.model';
import { LetraCancionModelo } from '../models/letra-cancion.model';
import { ResultadoCancionModelo } from '../models/resultado-cancion.model';

export const CANCIONES_DAO = Symbol('CANCIONES_DAO');

export type DatosNuevoResultadoCancion = {
  idPerfil: string;
  idCancion: string;
  dificultad: DificultadCancion;
  puntuacion: number;
  aciertos: number;
  fallos: number;
  completada: boolean;
};

export type DatosNuevaCancion = {
  titulo: string;
  artista: string;
  youtubeId: string;
  idioma: string;
  letra: LetraCancionModelo;
};

export interface ICancionesDao {
  /** Si `textoBusqueda` viene, filtra por título o artista (ilike). */
  listarActivas(textoBusqueda?: string | null): Promise<CancionModelo[]>;
  buscarActivaPorId(idCancion: string): Promise<CancionModelo | null>;
  buscarActivaPorYoutubeId(youtubeId: string): Promise<CancionModelo | null>;
  crear(datos: DatosNuevaCancion): Promise<CancionModelo>;
  guardarResultado(
    datos: DatosNuevoResultadoCancion,
  ): Promise<ResultadoCancionModelo>;
}
