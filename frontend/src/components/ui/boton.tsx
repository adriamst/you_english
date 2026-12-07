import type { ButtonHTMLAttributes } from 'react';

export type VarianteBoton =
  | 'primario'
  | 'secundario'
  | 'peligro'
  | 'contorno-claro';

const BASE =
  'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50';

const ESTILOS_VARIANTE: Record<VarianteBoton, string> = {
  primario: 'bg-teal-700 text-white hover:bg-teal-800',
  secundario: 'border border-stone-300 bg-white text-stone-800 hover:bg-stone-50',
  peligro: 'border border-red-200 bg-white text-red-700 hover:bg-red-50',
  // Para fondos oscuros (p. ej. la franja verde de la landing).
  'contorno-claro':
    'border border-teal-300 bg-transparent text-white hover:bg-teal-800',
};

export function clasesBoton(
  variante: VarianteBoton = 'primario',
  className = '',
): string {
  return `${BASE} ${ESTILOS_VARIANTE[variante]} ${className}`.trim();
}

type PropsBoton = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: VarianteBoton;
};

export function Boton({
  variante = 'primario',
  className = '',
  type = 'button',
  ...props
}: PropsBoton) {
  return (
    <button type={type} className={clasesBoton(variante, className)} {...props} />
  );
}
