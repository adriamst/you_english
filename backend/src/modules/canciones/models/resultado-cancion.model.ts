import { DificultadCancion } from '../constants/dificultades-cancion.constants';

export class ResultadoCancionModelo {
  constructor(
    public readonly id: string,
    public readonly idPerfil: string,
    public readonly idCancion: string,
    public readonly dificultad: DificultadCancion,
    public readonly puntuacion: number,
    public readonly aciertos: number,
    public readonly fallos: number,
    public readonly completada: boolean,
    public readonly creadoEn: string,
  ) {}
}
