import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ClienteLrclib } from './clientes/cliente-lrclib';
import { ClienteYoutube } from './clientes/cliente-youtube';
import {
  DIFICULTADES_CANCION,
  DificultadCancion,
  PORCENTAJE_HUECOS,
} from './constants/dificultades-cancion.constants';
import { CANCIONES_DAO, ICancionesDao } from './dao/canciones.dao.interface';
import { CancionExternaRespuestaDto } from './dto/cancion-externa-respuesta.dto';
import {
  CancionPartidaRespuestaDto,
  CancionResumenRespuestaDto,
  ResultadoCancionRespuestaDto,
} from './dto/cancion-respuesta.dto';
import { GuardarResultadoCancionDto } from './dto/guardar-resultado-cancion.dto';
import { ImportarCancionDto } from './dto/importar-cancion.dto';
import { CancionMapper } from './mappers/cancion.mapper';
import { LetraCancionModelo } from './models/letra-cancion.model';
import {
  extraerYoutubeId,
  parsearLrcALetra,
} from './utilidades/parsear-lrc';

type IndicePalabra = { indiceLinea: number; indicePalabra: number };

@Injectable()
export class CancionesService {
  constructor(
    @Inject(CANCIONES_DAO) private readonly cancionesDao: ICancionesDao,
    private readonly clienteLrclib: ClienteLrclib,
    private readonly clienteYoutube: ClienteYoutube,
  ) {}

  async listar(
    textoBusqueda?: string,
  ): Promise<CancionResumenRespuestaDto[]> {
    const q = textoBusqueda?.trim().slice(0, 80) || null;
    const canciones = await this.cancionesDao.listarActivas(q);
    return canciones.map((c) => CancionMapper.aResumenDto(c));
  }

  async buscarExternas(
    textoBusqueda: string | undefined,
  ): Promise<CancionExternaRespuestaDto[]> {
    const q = textoBusqueda?.trim().slice(0, 80);
    if (!q || q.length < 2) {
      throw new BadRequestException(
        'Escribe al menos 2 caracteres para buscar en línea',
      );
    }

    const resultados = await this.clienteLrclib.buscar(q);
    const requiereManual = !this.clienteYoutube.tieneApiKey();

    return resultados.slice(0, 12).map((r) => ({
      idLrclib: r.id,
      titulo: r.trackName,
      artista: r.artistName,
      album: r.albumName,
      duracionSegundos: Math.round(r.duration),
      youtubeIdSugerido: null,
      requiereYoutubeManual: requiereManual,
    }));
  }

  async importar(
    cuerpo: ImportarCancionDto,
  ): Promise<CancionResumenRespuestaDto> {
    const detalle = await this.clienteLrclib.obtenerPorId(cuerpo.idLrclib);
    if (detalle.instrumental || !detalle.syncedLyrics?.trim()) {
      throw new BadRequestException(
        'Esa pista no tiene letra sincronizada usable',
      );
    }

    let youtubeId =
      (cuerpo.youtubeUrlOId
        ? extraerYoutubeId(cuerpo.youtubeUrlOId)
        : null) ?? null;

    if (!youtubeId) {
      youtubeId = await this.clienteYoutube.buscarVideoId(
        detalle.artistName,
        detalle.trackName,
      );
    }

    if (!youtubeId) {
      throw new BadRequestException(
        this.clienteYoutube.tieneApiKey()
          ? 'YouTube no devolvió un vídeo para esta canción; prueba pegando un enlace'
          : 'Configura YOUTUBE_API_KEY o pega un enlace/ID de YouTube',
      );
    }

    const existente =
      await this.cancionesDao.buscarActivaPorYoutubeId(youtubeId);
    if (existente) {
      return CancionMapper.aResumenDto(existente);
    }

    const letra = parsearLrcALetra(detalle.syncedLyrics);
    if (letra.lineas.length === 0) {
      throw new BadRequestException('No se pudo interpretar la letra LRC');
    }

    const creada = await this.cancionesDao.crear({
      titulo: detalle.trackName.slice(0, 120),
      artista: detalle.artistName.slice(0, 120),
      youtubeId,
      idioma: 'en',
      letra,
    });
    return CancionMapper.aResumenDto(creada);
  }

  async obtenerPartida(
    idCancion: string,
    dificultadCruda: string | undefined,
  ): Promise<CancionPartidaRespuestaDto> {
    const dificultad = this.parsearDificultad(dificultadCruda);
    const cancion = await this.cancionesDao.buscarActivaPorId(idCancion);
    if (!cancion) {
      throw new NotFoundException('Canción no encontrada');
    }

    const { letra, totalHuecos } = this.marcarHuecos(
      cancion.letra,
      cancion.id,
      dificultad,
    );
    return CancionMapper.aPartidaDto(
      cancion,
      dificultad,
      letra,
      totalHuecos,
    );
  }

  async guardarResultado(
    idUsuario: string,
    idCancion: string,
    cuerpo: GuardarResultadoCancionDto,
  ): Promise<ResultadoCancionRespuestaDto> {
    const cancion = await this.cancionesDao.buscarActivaPorId(idCancion);
    if (!cancion) {
      throw new NotFoundException('Canción no encontrada');
    }

    const resultado = await this.cancionesDao.guardarResultado({
      idPerfil: idUsuario,
      idCancion,
      dificultad: cuerpo.dificultad,
      puntuacion: cuerpo.puntuacion,
      aciertos: cuerpo.aciertos,
      fallos: cuerpo.fallos,
      completada: cuerpo.completada,
    });
    return CancionMapper.aResultadoDto(resultado);
  }

  /**
   * Elige un subconjunto determinista de palabras como huecos
   * según id de canción + dificultad.
   */
  marcarHuecos(
    letra: LetraCancionModelo,
    idCancion: string,
    dificultad: DificultadCancion,
  ): { letra: LetraCancionModelo; totalHuecos: number } {
    const indices: IndicePalabra[] = [];
    for (let i = 0; i < letra.lineas.length; i++) {
      const linea = letra.lineas[i];
      for (let j = 0; j < linea.palabras.length; j++) {
        indices.push({ indiceLinea: i, indicePalabra: j });
      }
    }

    if (indices.length === 0) {
      return { letra: structuredClone(letra), totalHuecos: 0 };
    }

    const porcentaje = PORCENTAJE_HUECOS[dificultad];
    const cantidad = Math.max(1, Math.round(indices.length * porcentaje));
    const seleccionados = this.elegirIndicesDeterministas(
      indices.length,
      cantidad,
      `${idCancion}:${dificultad}`,
    );

    const copia: LetraCancionModelo = structuredClone(letra);
    for (let plano = 0; plano < indices.length; plano++) {
      const { indiceLinea, indicePalabra } = indices[plano];
      copia.lineas[indiceLinea].palabras[indicePalabra].esHueco =
        seleccionados.has(plano);
    }

    return { letra: copia, totalHuecos: seleccionados.size };
  }

  private parsearDificultad(valor: string | undefined): DificultadCancion {
    const d = (valor ?? 'intermedio') as DificultadCancion;
    if (!DIFICULTADES_CANCION.includes(d)) {
      throw new BadRequestException(
        `Dificultad inválida. Usa: ${DIFICULTADES_CANCION.join(', ')}`,
      );
    }
    return d;
  }

  /** Selección estable: recorrido con paso fijo y offset del hash. */
  private elegirIndicesDeterministas(
    total: number,
    cantidad: number,
    semilla: string,
  ): Set<number> {
    if (cantidad >= total) {
      return new Set(Array.from({ length: total }, (_, i) => i));
    }

    const offset = this.hashSimple(semilla) % total;
    const elegidos = new Set<number>();
    const paso = total / cantidad;
    for (let i = 0; i < cantidad; i++) {
      const indice = Math.floor(offset + i * paso) % total;
      elegidos.add(indice);
    }
    // Si hubo colisiones por redondeo, rellena en orden.
    let cursor = 0;
    while (elegidos.size < cantidad) {
      elegidos.add(cursor % total);
      cursor += 1;
    }
    return elegidos;
  }

  private hashSimple(texto: string): number {
    let h = 0;
    for (let i = 0; i < texto.length; i++) {
      h = (h * 31 + texto.charCodeAt(i)) >>> 0;
    }
    return h;
  }
}
