export class TarjetaEjemploModelo {
  constructor(
    /** Palabra en inglés (nombre de la tarjeta). */
    public readonly nombre: string,
    /** Significado en español y una frase de ejemplo. */
    public readonly significado: string,
    /** Nombre de archivo (sin extensión) de la ilustración en el frontend. */
    public readonly archivo: string,
    /** Emoji que dibuja la ilustración (solo se usa para generarla). */
    public readonly emoji: string,
  ) {}
}

export class TemaEjemploModelo {
  constructor(
    /** Identificador estable, también es la carpeta de las ilustraciones. */
    public readonly clave: string,
    public readonly nombre: string,
    public readonly descripcion: string,
    public readonly tarjetas: TarjetaEjemploModelo[],
  ) {}

  rutaImagen(tarjeta: TarjetaEjemploModelo): string {
    return `/ejemplos/${this.clave}/${tarjeta.archivo}.svg`;
  }
}
