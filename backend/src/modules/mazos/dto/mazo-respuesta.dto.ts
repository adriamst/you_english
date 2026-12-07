export class MazoRespuestaDto {
  id!: string;
  nombre!: string;
  descripcion!: string | null;
  creadoEn!: string;
}

export class MazoResumenRespuestaDto extends MazoRespuestaDto {
  totalTarjetas!: number;
  pendientes!: number;
}
