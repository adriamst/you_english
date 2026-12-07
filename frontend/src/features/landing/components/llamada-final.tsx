import { BotonesAcceso } from './botones-acceso';

type Props = {
  haySesion: boolean;
};

export function LlamadaFinal({ haySesion }: Props) {
  return (
    <section className="bg-teal-700">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 px-6 py-14 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-white">
            {haySesion ? 'Sigue donde lo dejaste' : 'Empieza hoy, es gratis'}
          </h2>
          <p className="mt-2 max-w-xl text-teal-50">
            {haySesion
              ? 'Tus actividades te esperan en tu panel.'
              : 'Crea tu cuenta y arma tu primer tema de tarjetas con fotos en minutos.'}
          </p>
        </div>
        <BotonesAcceso haySesion={haySesion} sobreFondoOscuro />
      </div>
    </section>
  );
}
