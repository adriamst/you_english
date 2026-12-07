import Link from 'next/link';
import type { ComponentProps } from 'react';
import { clasesBoton, type VarianteBoton } from './boton';

type PropsEnlaceBoton = ComponentProps<typeof Link> & {
  variante?: VarianteBoton;
};

export function EnlaceBoton({
  variante = 'primario',
  className = '',
  ...props
}: PropsEnlaceBoton) {
  return <Link className={clasesBoton(variante, className)} {...props} />;
}
