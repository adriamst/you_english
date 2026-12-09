import { DificultadCancion } from '../constants/dificultades-cancion.constants';
import { CancionModelo } from '../models/cancion.model';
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

export interface ICancionesDao {
  listarActivas(): Promise<CancionModelo[]>;
  buscarActivaPorId(idCancion: string): Promise<CancionModelo | null>;
  guardarResultado(
    datos: DatosNuevoResultadoCancion,
  ): Promise<ResultadoCancionModelo>;
}
