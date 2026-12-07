import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PerfilBasicoModelo } from '../models/perfil-basico.model';
import { PermisoModelo } from '../models/permiso.model';
import { UsuarioConPermisosModelo } from '../models/usuario-con-permisos.model';
import { IPermisosDao } from './permisos.dao.interface';

type FilaPermiso = { codigo: string; descripcion: string };
type FilaPerfil = { id: string; email: string | null };
type FilaPerfilPermiso = { id_perfil: string; codigo_permiso: string };

@Injectable()
export class PermisosDao implements IPermisosDao {
  private readonly cliente: SupabaseClient;

  constructor(private readonly configService: ConfigService) {
    const url = this.configService.getOrThrow<string>('supabase.url');
    const serviceRoleKey = this.configService.getOrThrow<string>(
      'supabase.serviceRoleKey',
    );
    this.cliente = createClient(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  async obtenerCodigosPorUsuario(idUsuario: string): Promise<string[]> {
    const { data, error } = await this.cliente
      .from('perfil_permisos')
      .select('codigo_permiso')
      .eq('id_perfil', idUsuario)
      .returns<Pick<FilaPerfilPermiso, 'codigo_permiso'>[]>();

    if (error) {
      throw new InternalServerErrorException(
        'No se pudieron leer los permisos del usuario',
      );
    }
    return (data ?? []).map((fila) => fila.codigo_permiso);
  }

  async listarCatalogo(): Promise<PermisoModelo[]> {
    const { data, error } = await this.cliente
      .from('permisos')
      .select('codigo, descripcion')
      .order('codigo', { ascending: true })
      .returns<FilaPermiso[]>();

    if (error) {
      throw new InternalServerErrorException(
        'No se pudo leer el catálogo de permisos',
      );
    }
    return (data ?? []).map(
      (fila) => new PermisoModelo(fila.codigo, fila.descripcion),
    );
  }

  async listarUsuariosConPermisos(): Promise<UsuarioConPermisosModelo[]> {
    const [perfiles, asignaciones] = await Promise.all([
      this.cliente
        .from('perfiles')
        .select('id, email')
        .order('email', { ascending: true })
        .returns<FilaPerfil[]>(),
      this.cliente
        .from('perfil_permisos')
        .select('id_perfil, codigo_permiso')
        .returns<FilaPerfilPermiso[]>(),
    ]);

    if (perfiles.error || asignaciones.error) {
      throw new InternalServerErrorException(
        'No se pudieron leer los usuarios y sus permisos',
      );
    }

    const permisosPorUsuario = new Map<string, string[]>();
    for (const fila of asignaciones.data ?? []) {
      const lista = permisosPorUsuario.get(fila.id_perfil) ?? [];
      lista.push(fila.codigo_permiso);
      permisosPorUsuario.set(fila.id_perfil, lista);
    }

    return (perfiles.data ?? []).map(
      (perfil) =>
        new UsuarioConPermisosModelo(
          perfil.id,
          perfil.email,
          (permisosPorUsuario.get(perfil.id) ?? []).sort(),
        ),
    );
  }

  async buscarPerfil(idUsuario: string): Promise<PerfilBasicoModelo | null> {
    const { data, error } = await this.cliente
      .from('perfiles')
      .select('id, email')
      .eq('id', idUsuario)
      .maybeSingle<FilaPerfil>();

    if (error) {
      throw new InternalServerErrorException('No se pudo comprobar el usuario');
    }
    return data ? new PerfilBasicoModelo(data.id, data.email) : null;
  }

  async reemplazarPermisosDeUsuario(
    idUsuario: string,
    codigos: string[],
  ): Promise<void> {
    // Primero se agregan los nuevos y luego se quitan los sobrantes,
    // así el usuario nunca queda sin permisos si falla a la mitad.
    if (codigos.length > 0) {
      const { error: errorUpsert } = await this.cliente
        .from('perfil_permisos')
        .upsert(
          codigos.map((codigo) => ({
            id_perfil: idUsuario,
            codigo_permiso: codigo,
          })),
          { onConflict: 'id_perfil,codigo_permiso' },
        );
      if (errorUpsert) {
        throw new InternalServerErrorException(
          'No se pudieron guardar los permisos',
        );
      }
    }

    let consultaBorrado = this.cliente
      .from('perfil_permisos')
      .delete()
      .eq('id_perfil', idUsuario);

    if (codigos.length > 0) {
      const lista = codigos.map((c) => `"${c}"`).join(',');
      consultaBorrado = consultaBorrado.not('codigo_permiso', 'in', `(${lista})`);
    }

    const { error: errorBorrado } = await consultaBorrado;
    if (errorBorrado) {
      throw new InternalServerErrorException(
        'No se pudieron quitar los permisos sobrantes',
      );
    }
  }
}
