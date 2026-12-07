export type EstadoAccionTarjetas = {
  error?: string;
  success?: string;
};

export function mensajeDeError(error: unknown, porDefecto: string): string {
  return error instanceof Error ? error.message : porDefecto;
}
