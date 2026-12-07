import { MazoResumenModelo } from '../models/mazo-resumen.model';
import { MazoModelo } from '../models/mazo.model';

export const MAZOS_DAO = Symbol('MAZOS_DAO');

export interface IMazosDao {
  listarConResumenPorUsuario(idUsuario: string): Promise<MazoResumenModelo[]>;
  buscarDeUsuario(idUsuario: string, idMazo: string): Promise<MazoModelo | null>;
  crear(
    idUsuario: string,
    nombre: string,
    descripcion: string | null,
  ): Promise<MazoModelo>;
  /** Devuelve true si el mazo existía y era del usuario. */
  eliminarDeUsuario(idUsuario: string, idMazo: string): Promise<boolean>;
}
