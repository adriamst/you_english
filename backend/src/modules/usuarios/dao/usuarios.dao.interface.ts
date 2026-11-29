import { UsuarioModelo } from '../models/usuario.model';

export const USUARIOS_DAO = Symbol('USUARIOS_DAO');

export interface IUsuariosDao {
  buscarPorId(id: string): Promise<UsuarioModelo | null>;
}
