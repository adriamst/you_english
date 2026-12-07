import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { ProgramacionTarjetaModelo } from '../models/programacion-tarjeta.model';
import { TarjetaModelo } from '../models/tarjeta.model';
import { ITarjetasDao } from './tarjetas.dao.interface';

type FilaTarjeta = {
  id: string;
  id_mazo: string;
  frente: string;
  reverso: string;
  facilidad: number | string;
  intervalo_dias: number;
  repeticiones: number;
  proxima_revision: string;
  creado_en: string;
};

const COLUMNAS_TARJETA =
  'id, id_mazo, frente, reverso, facilidad, intervalo_dias, repeticiones, proxima_revision, creado_en';

function aModelo(fila: FilaTarjeta): TarjetaModelo {
  return new TarjetaModelo(
    fila.id,
    fila.id_mazo,
    fila.frente,
    fila.reverso,
    Number(fila.facilidad),
    fila.intervalo_dias,
    fila.repeticiones,
    fila.proxima_revision,
    fila.creado_en,
  );
}

@Injectable()
export class TarjetasDao implements ITarjetasDao {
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

  async listarPorMazo(idMazo: string): Promise<TarjetaModelo[]> {
    const { data, error } = await this.cliente
      .from('tarjetas')
      .select(COLUMNAS_TARJETA)
      .eq('id_mazo', idMazo)
      .order('creado_en', { ascending: false })
      .returns<FilaTarjeta[]>();

    if (error) {
      throw new InternalServerErrorException('No se pudieron leer las tarjetas');
    }
    return (data ?? []).map(aModelo);
  }

  async listarPendientes(
    idMazo: string,
    ahora: Date,
    limite: number,
  ): Promise<TarjetaModelo[]> {
    const { data, error } = await this.cliente
      .from('tarjetas')
      .select(COLUMNAS_TARJETA)
      .eq('id_mazo', idMazo)
      .lte('proxima_revision', ahora.toISOString())
      .order('proxima_revision', { ascending: true })
      .limit(limite)
      .returns<FilaTarjeta[]>();

    if (error) {
      throw new InternalServerErrorException(
        'No se pudieron leer las tarjetas pendientes',
      );
    }
    return (data ?? []).map(aModelo);
  }

  async buscarEnMazo(
    idMazo: string,
    idTarjeta: string,
  ): Promise<TarjetaModelo | null> {
    const { data, error } = await this.cliente
      .from('tarjetas')
      .select(COLUMNAS_TARJETA)
      .eq('id', idTarjeta)
      .eq('id_mazo', idMazo)
      .maybeSingle<FilaTarjeta>();

    if (error) {
      throw new InternalServerErrorException('No se pudo leer la tarjeta');
    }
    return data ? aModelo(data) : null;
  }

  async crear(
    idMazo: string,
    frente: string,
    reverso: string,
  ): Promise<TarjetaModelo> {
    const { data, error } = await this.cliente
      .from('tarjetas')
      .insert({ id_mazo: idMazo, frente, reverso })
      .select(COLUMNAS_TARJETA)
      .single<FilaTarjeta>();

    if (error || !data) {
      throw new InternalServerErrorException('No se pudo crear la tarjeta');
    }
    return aModelo(data);
  }

  async eliminarDeMazo(idMazo: string, idTarjeta: string): Promise<boolean> {
    const { data, error } = await this.cliente
      .from('tarjetas')
      .delete()
      .eq('id', idTarjeta)
      .eq('id_mazo', idMazo)
      .select('id')
      .returns<{ id: string }[]>();

    if (error) {
      throw new InternalServerErrorException('No se pudo eliminar la tarjeta');
    }
    return (data ?? []).length > 0;
  }

  async guardarProgramacion(
    idMazo: string,
    idTarjeta: string,
    programacion: ProgramacionTarjetaModelo,
  ): Promise<TarjetaModelo | null> {
    const { data, error } = await this.cliente
      .from('tarjetas')
      .update({
        facilidad: programacion.facilidad,
        intervalo_dias: programacion.intervaloDias,
        repeticiones: programacion.repeticiones,
        proxima_revision: programacion.proximaRevision.toISOString(),
      })
      .eq('id', idTarjeta)
      .eq('id_mazo', idMazo)
      .select(COLUMNAS_TARJETA)
      .maybeSingle<FilaTarjeta>();

    if (error) {
      throw new InternalServerErrorException('No se pudo guardar el repaso');
    }
    return data ? aModelo(data) : null;
  }
}
