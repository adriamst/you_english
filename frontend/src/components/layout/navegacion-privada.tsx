'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type EnlaceNavegacion = {
  href: string;
  etiqueta: string;
};

type Props = {
  enlaces: EnlaceNavegacion[];
};

export function NavegacionPrivada({ enlaces }: Props) {
  const ruta = usePathname();

  return (
    <nav aria-label="Principal" className="flex items-center gap-1">
      {enlaces.map((enlace) => {
        const activo =
          ruta === enlace.href || ruta.startsWith(`${enlace.href}/`);
        return (
          <Link
            key={enlace.href}
            href={enlace.href}
            aria-current={activo ? 'page' : undefined}
            className={`rounded-md px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
              activo
                ? 'bg-teal-50 text-teal-900'
                : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
            }`}
          >
            {enlace.etiqueta}
          </Link>
        );
      })}
    </nav>
  );
}
