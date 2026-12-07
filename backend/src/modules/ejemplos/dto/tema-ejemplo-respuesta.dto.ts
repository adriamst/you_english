export class TemaEjemploRespuestaDto {
  clave!: string;
  nombre!: string;
  descripcion!: string;
  totalTarjetas!: number;
  /** Ilustración de la primera tarjeta, para mostrar como portada. */
  imagenPortada!: string;
  /** El usuario ya tiene un tema con ese nombre. */
  yaAgregado!: boolean;
}
