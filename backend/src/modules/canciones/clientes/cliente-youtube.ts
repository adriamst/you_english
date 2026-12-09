import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type ItemBusquedaYoutube = {
  id?: { videoId?: string };
  snippet?: {
    title?: string;
    channelTitle?: string;
    description?: string;
  };
};

@Injectable()
export class ClienteYoutube {
  private readonly logger = new Logger(ClienteYoutube.name);

  constructor(private readonly configService: ConfigService) {}

  tieneApiKey(): boolean {
    return Boolean(this.configService.get<string>('youtube.apiKey')?.trim());
  }

  /**
   * Busca un vídeo embebible para artista + título.
   * Prefiere “Topic”, “Official Audio” y evita karaoke/lyrics cuando puede.
   */
  async buscarVideoId(
    artista: string,
    titulo: string,
  ): Promise<string | null> {
    const apiKey = this.configService.get<string>('youtube.apiKey')?.trim();
    if (!apiKey) {
      return null;
    }

    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('type', 'video');
    url.searchParams.set('maxResults', '5');
    url.searchParams.set('videoEmbeddable', 'true');
    url.searchParams.set('q', `${artista} ${titulo}`);
    url.searchParams.set('key', apiKey);

    try {
      const respuesta = await fetch(url);
      if (!respuesta.ok) {
        const cuerpo = await respuesta.text().catch(() => '');
        this.logger.warn(
          `YouTube search HTTP ${respuesta.status}: ${cuerpo.slice(0, 180)}`,
        );
        return null;
      }
      const json = (await respuesta.json()) as {
        items?: ItemBusquedaYoutube[];
      };
      const items = json.items ?? [];
      if (items.length === 0) {
        return null;
      }

      const ordenados = [...items].sort(
        (a, b) => this.puntuarItem(b, artista, titulo) - this.puntuarItem(a, artista, titulo),
      );
      return ordenados[0]?.id?.videoId ?? null;
    } catch (error) {
      this.logger.warn(`YouTube search falló: ${String(error)}`);
      return null;
    }
  }

  private puntuarItem(
    item: ItemBusquedaYoutube,
    artista: string,
    titulo: string,
  ): number {
    const tituloVid = (item.snippet?.title ?? '').toLowerCase();
    const canal = (item.snippet?.channelTitle ?? '').toLowerCase();
    const artistaL = artista.toLowerCase();
    const tituloL = titulo.toLowerCase();
    let puntos = 0;

    if (canal.includes('topic')) puntos += 8;
    if (tituloVid.includes('official audio')) puntos += 6;
    if (tituloVid.includes('official')) puntos += 3;
    if (tituloVid.includes(tituloL.slice(0, 20))) puntos += 4;
    if (tituloVid.includes(artistaL.slice(0, 20)) || canal.includes(artistaL.slice(0, 20))) {
      puntos += 3;
    }
    if (tituloVid.includes('karaoke') || tituloVid.includes('lyrics')) {
      puntos -= 5;
    }
    if (tituloVid.includes('live') || tituloVid.includes('cover')) {
      puntos -= 2;
    }
    return puntos;
  }
}
