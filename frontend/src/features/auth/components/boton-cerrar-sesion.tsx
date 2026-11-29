import { Boton } from '@/components/ui/boton';
import { accionCerrarSesion } from '../actions/cerrar-sesion';

export function BotonCerrarSesion() {
  return (
    <form action={accionCerrarSesion}>
      <Boton type="submit" variante="secundario">
        Cerrar sesión
      </Boton>
    </form>
  );
}
