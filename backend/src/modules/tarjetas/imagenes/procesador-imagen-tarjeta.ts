import { BadRequestException, Injectable } from '@nestjs/common';
import sharp from 'sharp';

/** Tamaño máximo del archivo recibido (Vercel limita el cuerpo de la petición a 4,5 MB). */
export const TAMANO_MAXIMO_IMAGEN_BYTES = 4 * 1024 * 1024;

const LADO_MAXIMO_PX = 900;
const CALIDAD_JPEG = 82;
const FORMATOS_ACEPTADOS = new Set(['jpeg', 'png', 'webp']);
const MAXIMO_PIXELES = 40_000_000;

/**
 * Valida y normaliza las fotos de las tarjetas:
 * comprueba que realmente sea una imagen (por su contenido, no por el nombre),
 * corrige la orientación, la reduce y la convierte a JPEG.
 */
@Injectable()
export class ProcesadorImagenTarjeta {
  async procesar(contenido: Buffer): Promise<Buffer> {
    try {
      const metadatos = await sharp(contenido, {
        limitInputPixels: MAXIMO_PIXELES,
      }).metadata();

      if (!metadatos.format || !FORMATOS_ACEPTADOS.has(metadatos.format)) {
        throw new BadRequestException('La foto debe ser JPG, PNG o WebP');
      }

      return await sharp(contenido, { limitInputPixels: MAXIMO_PIXELES })
        .rotate() // aplica la orientación EXIF y la descarta
        .resize({
          width: LADO_MAXIMO_PX,
          height: LADO_MAXIMO_PX,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .flatten({ background: '#ffffff' }) // PNG/WebP con transparencia
        .jpeg({ quality: CALIDAD_JPEG, mozjpeg: true })
        .toBuffer();
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        'No se pudo leer la foto. Prueba con otra en formato JPG, PNG o WebP.',
      );
    }
  }
}
