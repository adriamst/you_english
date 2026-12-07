import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { IImagenesTarjetasDao } from './imagenes-tarjetas.dao.interface';

const BUCKET = 'tarjetas';
const SEGUNDOS_VALIDEZ_URL = 60 * 60;

function esRutaEstatica(ruta: string): boolean {
  return ruta.startsWith('/');
}

@Injectable()
export class ImagenesTarjetasDao implements IImagenesTarjetasDao {
  private readonly logger = new Logger(ImagenesTarjetasDao.name);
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

  async subir(ruta: string, contenido: Buffer): Promise<void> {
    const { error } = await this.cliente.storage
      .from(BUCKET)
      .upload(ruta, contenido, { contentType: 'image/jpeg', upsert: false });

    if (error) {
      this.logger.error(`No se pudo guardar la foto: ${error.message}`);
      throw new InternalServerErrorException('No se pudo guardar la foto');
    }
  }

  async resolverUrls(rutas: string[]): Promise<Map<string, string>> {
    const urls = new Map<string, string>();
    const unicas = [...new Set(rutas)];

    const deStorage: string[] = [];
    for (const ruta of unicas) {
      if (esRutaEstatica(ruta)) {
        urls.set(ruta, ruta);
      } else {
        deStorage.push(ruta);
      }
    }
    if (deStorage.length === 0) {
      return urls;
    }

    const { data, error } = await this.cliente.storage
      .from(BUCKET)
      .createSignedUrls(deStorage, SEGUNDOS_VALIDEZ_URL);

    if (error) {
      this.logger.warn(`No se pudieron firmar las fotos: ${error.message}`);
      return urls;
    }
    for (const item of data ?? []) {
      if (item.path && item.signedUrl) {
        urls.set(item.path, item.signedUrl);
      }
    }
    return urls;
  }

  async eliminar(rutas: string[]): Promise<void> {
    const deStorage = rutas.filter((ruta) => !esRutaEstatica(ruta));
    if (deStorage.length === 0) {
      return;
    }
    const { error } = await this.cliente.storage.from(BUCKET).remove(deStorage);
    if (error) {
      this.logger.warn(`No se pudieron borrar las fotos: ${error.message}`);
    }
  }
}
