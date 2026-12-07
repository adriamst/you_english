import Link from 'next/link';
import { BotonCerrarSesion } from '@/features/auth/components/boton-cerrar-sesion';
import {
  NavegacionPrivada,
  type EnlaceNavegacion,
} from './navegacion-privada';

type Props = {
  enlaces: EnlaceNavegacion[];
  email: string | null;
};

export function CabeceraPrivada({ enlaces, email }: Props) {
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-3">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/dashboard"
            className="text-base font-semibold tracking-tight text-teal-800"
          >
            you_english
          </Link>
          <NavegacionPrivada enlaces={enlaces} />
        </div>
        <div className="flex items-center gap-3">
          {email ? (
            <span className="hidden text-sm text-stone-500 sm:inline">
              {email}
            </span>
          ) : null}
          <BotonCerrarSesion />
        </div>
      </div>
    </header>
  );
}
