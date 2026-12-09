export class CancionExternaRespuestaDto {
  idLrclib!: number;
  titulo!: string;
  artista!: string;
  album!: string;
  duracionSegundos!: number;
  /** Si el servidor pudo resolver un vídeo con la API de YouTube. */
  youtubeIdSugerido!: string | null;
  requiereYoutubeManual!: boolean;
}
