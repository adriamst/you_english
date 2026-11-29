import type { InputHTMLAttributes } from 'react';

type PropsEntrada = InputHTMLAttributes<HTMLInputElement> & {
  etiqueta: string;
};

export function Entrada({
  etiqueta,
  id,
  className = '',
  ...props
}: PropsEntrada) {
  const idEntrada = id ?? props.name;
  return (
    <label className="flex flex-col gap-1.5 text-sm text-stone-700">
      <span className="font-medium">{etiqueta}</span>
      <input
        id={idEntrada}
        className={`rounded-md border border-stone-300 bg-white px-3 py-2 text-stone-900 outline-none ring-teal-700/30 focus:ring-2 ${className}`}
        {...props}
      />
    </label>
  );
}
