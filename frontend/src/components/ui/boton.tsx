import type { ButtonHTMLAttributes } from 'react';

type PropsBoton = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: 'primario' | 'secundario';
};

export function Boton({
  variante = 'primario',
  className = '',
  ...props
}: PropsBoton) {
  const base =
    'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition disabled:opacity-50';
  const estilos =
    variante === 'primario'
      ? 'bg-teal-700 text-white hover:bg-teal-800'
      : 'border border-stone-300 bg-white text-stone-800 hover:bg-stone-50';

  return <button className={`${base} ${estilos} ${className}`} {...props} />;
}
