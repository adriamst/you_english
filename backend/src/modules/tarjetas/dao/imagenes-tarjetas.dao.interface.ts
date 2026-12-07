export const IMAGENES_TARJETAS_DAO = Symbol('IMAGENES_TARJETAS_DAO');

/** Acceso a las fotos de las tarjetas (Supabase Storage, bucket privado). */
export interface IImagenesTarjetasDao {
  /** Guarda un JPEG en la ruta indicada. Lanza error si no se pudo guardar. */
  subir(ruta: string, contenido: Buffer): Promise<void>;
  /**
   * Devuelve un mapa ruta → URL. Las rutas estáticas (que empiezan por "/")
   * se devuelven tal cual; las de Storage se firman con caducidad corta.
   * Las rutas que no se pudieron firmar no aparecen en el mapa.
   */
  resolverUrls(rutas: string[]): Promise<Map<string, string>>;
  /** Borra fotos de Storage (ignora las rutas estáticas). Nunca lanza error. */
  eliminar(rutas: string[]): Promise<void>;
}
