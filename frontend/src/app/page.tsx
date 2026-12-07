import { CabeceraPublica } from '@/features/landing/components/cabecera-publica';
import { Heroe } from '@/features/landing/components/heroe';
import { LlamadaFinal } from '@/features/landing/components/llamada-final';
import { SeccionActividades } from '@/features/landing/components/seccion-actividades';
import { SeccionComoFunciona } from '@/features/landing/components/seccion-como-funciona';
import { obtenerSesion } from '@/lib/supabase/sesion';

export default async function PaginaInicio() {
  const sesion = await obtenerSesion();
  const haySesion = sesion !== null;

  return (
    <>
      <CabeceraPublica haySesion={haySesion} />
      <main className="flex-1">
        <Heroe haySesion={haySesion} />
        <SeccionActividades />
        <SeccionComoFunciona />
        <LlamadaFinal haySesion={haySesion} />
      </main>
      <footer className="border-t border-stone-200 bg-white">
        <p className="mx-auto w-full max-w-5xl px-6 py-6 text-sm text-stone-500">
          you_english · Plataforma para practicar inglés
        </p>
      </footer>
    </>
  );
}
