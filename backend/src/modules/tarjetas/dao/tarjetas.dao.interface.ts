import { ProgramacionTarjetaModelo } from '../models/programacion-tarjeta.model';
import { TarjetaModelo } from '../models/tarjeta.model';

export const TARJETAS_DAO = Symbol('TARJETAS_DAO');

/** Todas las operaciones asumen que el mazo ya se validó como del usuario. */
export interface ITarjetasDao {
  listarPorMazo(idMazo: string): Promise<TarjetaModelo[]>;
  listarPendientes(
    idMazo: string,
    ahora: Date,
    limite: number,
  ): Promise<TarjetaModelo[]>;
  buscarEnMazo(idMazo: string, idTarjeta: string): Promise<TarjetaModelo | null>;
  crear(idMazo: string, frente: string, reverso: string): Promise<TarjetaModelo>;
  /** Devuelve true si la tarjeta existía en ese mazo. */
  eliminarDeMazo(idMazo: string, idTarjeta: string): Promise<boolean>;
  guardarProgramacion(
    idMazo: string,
    idTarjeta: string,
    programacion: ProgramacionTarjetaModelo,
  ): Promise<TarjetaModelo | null>;
}
