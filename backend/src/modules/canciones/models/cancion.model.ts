import { LetraCancionModelo } from './letra-cancion.model';

export class CancionModelo {
  constructor(
    public readonly id: string,
    public readonly titulo: string,
    public readonly artista: string,
    public readonly youtubeId: string,
    public readonly idioma: string,
    public readonly letra: LetraCancionModelo,
    public readonly activa: boolean,
    public readonly creadoEn: string,
  ) {}
}
