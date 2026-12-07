import { EnlaceBoton } from '@/components/ui/enlace-boton';

type Props = {
  haySesion: boolean;
  /** `true` cuando está sobre un fondo oscuro (la llamada final). */
  sobreFondoOscuro?: boolean;
  tamano?: 'normal' | 'grande';
};

export function BotonesAcceso({
  haySesion,
  sobreFondoOscuro = false,
  tamano = 'normal',
}: Props) {
  const relleno = tamano === 'grande' ? 'px-6 py-3 text-base' : '';

  if (haySesion) {
    return (
      <EnlaceBoton
        href="/dashboard"
        variante={sobreFondoOscuro ? 'secundario' : 'primario'}
        className={relleno}
      >
        Ir a mis actividades
      </EnlaceBoton>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <EnlaceBoton
        href="/register"
        variante={sobreFondoOscuro ? 'secundario' : 'primario'}
        className={relleno}
      >
        Crear cuenta gratis
      </EnlaceBoton>
      <EnlaceBoton
        href="/login"
        variante={sobreFondoOscuro ? 'contorno-claro' : 'secundario'}
        className={relleno}
      >
        Ya tengo cuenta
      </EnlaceBoton>
    </div>
  );
}
