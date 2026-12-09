import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { DificultadCancion } from '../constants/dificultades-cancion.constants';
import { CancionModelo } from '../models/cancion.model';
import { LetraCancionModelo } from '../models/letra-cancion.model';
import { ResultadoCancionModelo } from '../models/resultado-cancion.model';
import {
  DatosNuevaCancion,
  DatosNuevoResultadoCancion,
  ICancionesDao,
} from './canciones.dao.interface';

type FilaCancion = {
  id: string;
  titulo: string;
  artista: string;
  youtube_id: string;
  idioma: string;
  letra: LetraCancionModelo;
  activa: boolean;
  creado_en: string;
};

type FilaResultado = {
  id: string;
  id_perfil: string;
  id_cancion: string;
  dificultad: DificultadCancion;
  puntuacion: number;
  aciertos: number;
  fallos: number;
  completada: boolean;
  creado_en: string;
};

const COLUMNAS_CANCION =
  'id, titulo, artista, youtube_id, idioma, letra, activa, creado_en';

/** Listado: sin letra completa (más liviano). */
const COLUMNAS_LISTADO =
  'id, titulo, artista, youtube_id, idioma, activa, creado_en';

type FilaListado = Omit<FilaCancion, 'letra'>;

function aModeloCancion(fila: FilaCancion): CancionModelo {
  return new CancionModelo(
    fila.id,
    fila.titulo,
    fila.artista,
    fila.youtube_id,
    fila.idioma,
    fila.letra,
    fila.activa,
    fila.creado_en,
  );
}

function aModeloListado(fila: FilaListado): CancionModelo {
  return new CancionModelo(
    fila.id,
    fila.titulo,
    fila.artista,
    fila.youtube_id,
    fila.idioma,
    { lineas: [] },
    fila.activa,
    fila.creado_en,
  );
}

/** Escapa comodines de LIKE para que la búsqueda sea literal. */
function escaparIlike(texto: string): string {
  return texto.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
}

function aModeloResultado(fila: FilaResultado): ResultadoCancionModelo {
  return new ResultadoCancionModelo(
    fila.id,
    fila.id_perfil,
    fila.id_cancion,
    fila.dificultad,
    fila.puntuacion,
    fila.aciertos,
    fila.fallos,
    fila.completada,
    fila.creado_en,
  );
}

@Injectable()
export class CancionesDao implements ICancionesDao {
  private readonly cliente: SupabaseClient;
  private readonly logger = new Logger(CancionesDao.name);

  constructor(private readonly configService: ConfigService) {
    const url = this.configService.getOrThrow<string>('supabase.url');
    const serviceRoleKey = this.configService.getOrThrow<string>(
      'supabase.serviceRoleKey',
    );
    this.cliente = createClient(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  async listarActivas(textoBusqueda?: string | null): Promise<CancionModelo[]> {
    let consulta = this.cliente
      .from('canciones')
      .select(COLUMNAS_LISTADO)
      .eq('activa', true)
      .order('creado_en', { ascending: true });

    const q = textoBusqueda?.trim().replace(/,/g, ' ');
    if (q) {
      // Comillas: PostgREST tolera espacios; escapamos % _ \
      const patron = `%${escaparIlike(q)}%`;
      consulta = consulta.or(
        `titulo.ilike."${patron}",artista.ilike."${patron}"`,
      );
    }

    const { data, error } = await consulta.returns<FilaListado[]>();

    if (error) {
      this.logger.error(
        `Error al listar canciones: ${error.code ?? 'sin-codigo'} ${error.message}`,
      );
      throw new InternalServerErrorException(
        'No se pudieron leer las canciones',
      );
    }
    return (data ?? []).map(aModeloListado);
  }

  async buscarActivaPorId(idCancion: string): Promise<CancionModelo | null> {
    const { data, error } = await this.cliente
      .from('canciones')
      .select(COLUMNAS_CANCION)
      .eq('id', idCancion)
      .eq('activa', true)
      .maybeSingle<FilaCancion>();

    if (error) {
      this.logger.error(
        `Error al leer canción: ${error.code ?? 'sin-codigo'} ${error.message}`,
      );
      throw new InternalServerErrorException('No se pudo leer la canción');
    }
    return data ? aModeloCancion(data) : null;
  }

  async buscarActivaPorYoutubeId(
    youtubeId: string,
  ): Promise<CancionModelo | null> {
    const { data, error } = await this.cliente
      .from('canciones')
      .select(COLUMNAS_CANCION)
      .eq('youtube_id', youtubeId)
      .eq('activa', true)
      .maybeSingle<FilaCancion>();

    if (error) {
      this.logger.error(
        `Error al buscar por youtube_id: ${error.code ?? 'sin-codigo'} ${error.message}`,
      );
      throw new InternalServerErrorException('No se pudo leer la canción');
    }
    return data ? aModeloCancion(data) : null;
  }

  async crear(datos: DatosNuevaCancion): Promise<CancionModelo> {
    const { data, error } = await this.cliente
      .from('canciones')
      .insert({
        titulo: datos.titulo,
        artista: datos.artista,
        youtube_id: datos.youtubeId,
        idioma: datos.idioma,
        letra: datos.letra,
        activa: true,
      })
      .select(COLUMNAS_CANCION)
      .single<FilaCancion>();

    if (error || !data) {
      this.logger.error(
        `Error al crear canción: ${error?.code ?? 'sin-codigo'} ${error?.message ?? 'sin datos'}`,
      );
      throw new InternalServerErrorException('No se pudo guardar la canción');
    }
    return aModeloCancion(data);
  }

  async guardarResultado(
    datos: DatosNuevoResultadoCancion,
  ): Promise<ResultadoCancionModelo> {
    const { data, error } = await this.cliente
      .from('resultados_cancion')
      .insert({
        id_perfil: datos.idPerfil,
        id_cancion: datos.idCancion,
        dificultad: datos.dificultad,
        puntuacion: datos.puntuacion,
        aciertos: datos.aciertos,
        fallos: datos.fallos,
        completada: datos.completada,
      })
      .select(
        'id, id_perfil, id_cancion, dificultad, puntuacion, aciertos, fallos, completada, creado_en',
      )
      .single<FilaResultado>();

    if (error || !data) {
      this.logger.error(
        `Error al guardar resultado: ${error?.code ?? 'sin-codigo'} ${error?.message ?? 'sin datos'}`,
      );
      throw new InternalServerErrorException(
        'No se pudo guardar el resultado de la canción',
      );
    }
    return aModeloResultado(data);
  }
}
