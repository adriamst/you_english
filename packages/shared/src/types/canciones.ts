export type DificultadCancion =
  | 'principiante'
  | 'intermedio'
  | 'avanzado'
  | 'experto';

export type PalabraLetra = {
  t: number;
  texto: string;
  /** True si el jugador debe rellenar esta palabra. */
  esHueco?: boolean;
};

export type LineaLetra = {
  t: number;
  texto: string;
  palabras: PalabraLetra[];
};

export type LetraCancion = {
  lineas: LineaLetra[];
};

export type CancionResumen = {
  id: string;
  titulo: string;
  artista: string;
  youtubeId: string;
  idioma: string;
};

export type CancionPartida = CancionResumen & {
  dificultad: DificultadCancion;
  letra: LetraCancion;
  totalHuecos: number;
};

export type ResultadoCancion = {
  id: string;
  idCancion: string;
  dificultad: DificultadCancion;
  puntuacion: number;
  aciertos: number;
  fallos: number;
  completada: boolean;
  creadoEn: string;
};

/** Resultado de búsqueda en LRCLIB (aún no en el catálogo). */
export type CancionExterna = {
  idLrclib: number;
  titulo: string;
  artista: string;
  album: string;
  duracionSegundos: number;
  youtubeIdSugerido: string | null;
  requiereYoutubeManual: boolean;
};
