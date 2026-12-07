export class TarjetaModelo {
  constructor(
    public readonly id: string,
    public readonly idMazo: string,
    public readonly nombre: string,
    public readonly significado: string | null,
    /** Ruta en Storage ("<idUsuario>/<uuid>.jpg") o ruta estática que empieza por "/". */
    public readonly imagenRuta: string | null,
    public readonly facilidad: number,
    public readonly intervaloDias: number,
    public readonly repeticiones: number,
    public readonly proximaRevision: string,
    public readonly creadoEn: string,
  ) {}
}
