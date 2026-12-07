import Link from 'next/link';
import { EnlaceBoton } from '@/components/ui/enlace-boton';

type Props = {
  haySesion: boolean;
};

export function CabeceraPublica({ haySesion }: Props) {
  return (
    <header className="border-b border-stone-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-6 py-3">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-teal-800"
        >
          you_english
        </Link>
        <nav aria-label="Acceso" className="flex items-center gap-2">
          {haySesion ? (
            <EnlaceBoton href="/dashboard">Mis actividades</EnlaceBoton>
          ) : (
            <>
              <EnlaceBoton href="/login" variante="secundario">
                Iniciar sesión
              </EnlaceBoton>
              <EnlaceBoton href="/register" className="hidden sm:inline-flex">
                Crear cuenta
              </EnlaceBoton>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
