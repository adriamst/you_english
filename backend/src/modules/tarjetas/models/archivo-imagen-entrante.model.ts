/** Lo mínimo que el Service necesita de un archivo recibido (sin depender de multer). */
export interface ArchivoImagenEntrante {
  buffer: Buffer;
  size: number;
}
