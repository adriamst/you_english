import {
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';

export type ResumenLrclib = {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  duration: number;
  hasSyncedLyrics: boolean;
  instrumental: boolean;
};

export type DetalleLrclib = {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  duration: number;
  syncedLyrics: string | null;
  instrumental: boolean;
};

const USER_AGENT =
  'you_english/1.0 (https://github.com/adriamst/you_english)';

@Injectable()
export class ClienteLrclib {
  private readonly logger = new Logger(ClienteLrclib.name);
  private readonly base = 'https://lrclib.net';

  async buscar(consulta: string): Promise<ResumenLrclib[]> {
    const url = new URL(`${this.base}/api/v2/search`);
    url.searchParams.set('q', consulta);
    const data = await this.getJson<ResumenLrclib[]>(url);
    return (data ?? []).filter(
      (r) => r.hasSyncedLyrics && !r.instrumental,
    );
  }

  async obtenerPorId(id: number): Promise<DetalleLrclib> {
    const url = new URL(`${this.base}/api/get/${id}`);
    return this.getJson<DetalleLrclib>(url);
  }

  private async getJson<T>(url: URL): Promise<T> {
    let respuesta: Response;
    try {
      respuesta = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT,
          'Lrclib-Client': USER_AGENT,
        },
      });
    } catch (error) {
      this.logger.error(`LRCLIB red: ${String(error)}`);
      throw new ServiceUnavailableException(
        'No se pudo contactar el servicio de letras',
      );
    }

    if (respuesta.status === 404) {
      throw new NotFoundException('Letra no encontrada en LRCLIB');
    }
    if (respuesta.status === 429) {
      throw new ServiceUnavailableException(
        'Demasiadas búsquedas de letras; espera un momento',
      );
    }
    if (!respuesta.ok) {
      this.logger.error(`LRCLIB HTTP ${respuesta.status}`);
      throw new ServiceUnavailableException(
        'Error al consultar el servicio de letras',
      );
    }
    return (await respuesta.json()) as T;
  }
}
