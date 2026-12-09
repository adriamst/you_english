import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { MazoResumenModelo } from '../models/mazo-resumen.model';
import { MazoModelo } from '../models/mazo.model';
import { IMazosDao } from './mazos.dao.interface';

type FilaMazo = {
  id: string;
  id_perfil: string;
  nombre: string;
  descripcion: string | null;
  creado_en: string;
};

type FilaRevision = { id_mazo: string; proxima_revision: string };

const COLUMNAS_MAZO = 'id, id_perfil, nombre, descripcion, creado_en';

function aModelo(fila: FilaMazo): MazoModelo {
  return new MazoModelo(
    fila.id,
    fila.id_perfil,
    fila.nombre,
    fila.descripcion,
    fila.creado_en,
  );
}

@Injectable()
export class MazosDao implements IMazosDao {
  private readonly cliente: SupabaseClient;
  private readonly logger = new Logger(MazosDao.name);

  constructor(private readonly configService: ConfigService) {
    const url = this.configService.getOrThrow<string>('supabase.url');
    const serviceRoleKey = this.configService.getOrThrow<string>(
      'supabase.serviceRoleKey',
    );
    this.cliente = createClient(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  async listarConResumenPorUsuario(
    idUsuario: string,
  ): Promise<MazoResumenModelo[]> {
    const { data: mazos, error } = await this.cliente
      .from('mazos')
      .select(COLUMNAS_MAZO)
      .eq('id_perfil', idUsuario)
      .order('creado_en', { ascending: false })
      .returns<FilaMazo[]>();

    if (error) {
      this.logger.error(
        `Error al leer mazos: ${error.code ?? 'sin-codigo'} ${error.message}`,
      );
      throw new InternalServerErrorException('No se pudieron leer los mazos');
    }
    if (!mazos || mazos.length === 0) {
      return [];
    }

    const { data: revisiones, error: errorRevisiones } = await this.cliente
      .from('tarjetas')
      .select('id_mazo, proxima_revision')
      .in(
        'id_mazo',
        mazos.map((m) => m.id),
      )
      .returns<FilaRevision[]>();

    if (errorRevisiones) {
      throw new InternalServerErrorException(
        'No se pudo calcular el resumen de los mazos',
      );
    }

    const ahora = Date.now();
    const totales = new Map<string, number>();
    const pendientes = new Map<string, number>();
    for (const fila of revisiones ?? []) {
      totales.set(fila.id_mazo, (totales.get(fila.id_mazo) ?? 0) + 1);
      if (new Date(fila.proxima_revision).getTime() <= ahora) {
        pendientes.set(fila.id_mazo, (pendientes.get(fila.id_mazo) ?? 0) + 1);
      }
    }

    return mazos.map(
      (fila) =>
        new MazoResumenModelo(
          aModelo(fila),
          totales.get(fila.id) ?? 0,
          pendientes.get(fila.id) ?? 0,
        ),
    );
  }

  async buscarDeUsuario(
    idUsuario: string,
    idMazo: string,
  ): Promise<MazoModelo | null> {
    const { data, error } = await this.cliente
      .from('mazos')
      .select(COLUMNAS_MAZO)
      .eq('id', idMazo)
      .eq('id_perfil', idUsuario)
      .maybeSingle<FilaMazo>();

    if (error) {
      throw new InternalServerErrorException('No se pudo leer el mazo');
    }
    return data ? aModelo(data) : null;
  }

  async crear(
    idUsuario: string,
    nombre: string,
    descripcion: string | null,
  ): Promise<MazoModelo> {
    const { data, error } = await this.cliente
      .from('mazos')
      .insert({ id_perfil: idUsuario, nombre, descripcion })
      .select(COLUMNAS_MAZO)
      .single<FilaMazo>();

    if (error || !data) {
      throw new InternalServerErrorException('No se pudo crear el mazo');
    }
    return aModelo(data);
  }

  async eliminarDeUsuario(idUsuario: string, idMazo: string): Promise<boolean> {
    const { data, error } = await this.cliente
      .from('mazos')
      .delete()
      .eq('id', idMazo)
      .eq('id_perfil', idUsuario)
      .select('id')
      .returns<{ id: string }[]>();

    if (error) {
      throw new InternalServerErrorException('No se pudo eliminar el mazo');
    }
    return (data ?? []).length > 0;
  }
}
