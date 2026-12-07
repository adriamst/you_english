import type { TextareaHTMLAttributes } from 'react';

type PropsAreaTexto = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  etiqueta: string;
};

export function AreaTexto({
  etiqueta,
  id,
  className = '',
  ...props
}: PropsAreaTexto) {
  const idArea = id ?? props.name;
  return (
    <label className="flex flex-col gap-1.5 text-sm text-stone-700">
      <span className="font-medium">{etiqueta}</span>
      <textarea
        id={idArea}
        className={`min-h-24 resize-y rounded-md border border-stone-300 bg-white px-3 py-2 text-stone-900 outline-none ring-teal-700/30 focus:ring-2 ${className}`}
        {...props}
      />
    </label>
  );
}
