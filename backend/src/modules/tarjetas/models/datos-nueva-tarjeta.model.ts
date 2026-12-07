/** Datos necesarios para insertar una tarjeta nueva. */
export class DatosNuevaTarjetaModelo {
  constructor(
    public readonly nombre: string,
    public readonly significado: string | null,
    public readonly imagenRuta: string | null,
  ) {}
}
