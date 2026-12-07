import { BotonesAcceso } from './botones-acceso';

type Props = {
  haySesion: boolean;
};

export function Heroe({ haySesion }: Props) {
  return (
    <section className="mx-auto grid w-full max-w-5xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
      <div>
        <p className="inline-block rounded-full bg-teal-100 px-3 py-1 text-sm font-medium text-teal-900">
          Plataforma para practicar inglés
        </p>
        <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-5xl">
          Aprende inglés con lo que ya te gusta
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-stone-600">
          Un solo lugar con varias actividades para practicar a tu ritmo:
          tarjetas de repetición espaciada, canciones para escribir con el
          teclado y mucho más que iremos sumando.
        </p>
        <div className="mt-8">
          <BotonesAcceso haySesion={haySesion} tamano="grande" />
        </div>
      </div>

      {/* Vista previa decorativa de una tarjeta Anki. */}
      <div className="relative mx-auto w-full max-w-sm" aria-hidden="true">
        <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl bg-teal-200/70" />
        <div className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl bg-teal-100" />
        <div className="relative flex min-h-64 flex-col justify-center gap-5 rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Frente
            </p>
            <p className="mt-2 text-2xl font-semibold text-stone-900">
              to look forward to
            </p>
          </div>
          <div className="border-t border-stone-200 pt-5">
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Reverso
            </p>
            <p className="mt-2 text-xl text-teal-800">esperar con ilusión</p>
          </div>
          <div className="flex justify-center gap-2 text-xs font-medium">
            <span className="rounded-md border border-red-200 px-2.5 py-1 text-red-700">
              Otra vez
            </span>
            <span className="rounded-md border border-amber-200 px-2.5 py-1 text-amber-700">
              Difícil
            </span>
            <span className="rounded-md border border-teal-200 px-2.5 py-1 text-teal-800">
              Bien
            </span>
            <span className="rounded-md border border-sky-200 px-2.5 py-1 text-sky-700">
              Fácil
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
