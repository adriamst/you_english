import type { Tarjeta } from '@you-english/shared';
import { accionEliminarTarjeta } from '../actions/eliminar-tarjeta';
import { BotonEliminarConConfirmacion } from './boton-eliminar-confirmacion';

type Props = {
  idMazo: string;
  tarjetas: Tarjeta[];
};

function describirProximaRevision(tarjeta: Tarjeta): string {
  if (tarjeta.pendiente) {
    return tarjeta.repeticiones === 0 ? 'Nueva' : 'Para repasar ahora';
  }
  if (tarjeta.diasParaRevision === 0) {
    return 'Vuelve hoy';
  }
  return tarjeta.diasParaRevision === 1
    ? 'Vuelve mañana'
    : `Vuelve en ${tarjeta.diasParaRevision} días`;
}

export function ListaTarjetas({ idMazo, tarjetas }: Props) {
  if (tarjetas.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center">
        <p className="font-medium text-stone-900">Este mazo está vacío</p>
        <p className="mt-1 text-sm text-stone-600">
          Agrega tu primera tarjeta con el formulario de arriba.
        </p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {tarjetas.map((tarjeta) => (
        <li
          key={tarjeta.id}
          className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-start sm:justify-between"
        >
          <div className="grid flex-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Frente
              </p>
              <p className="mt-1 whitespace-pre-wrap text-stone-900">
                {tarjeta.frente}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Reverso
              </p>
              <p className="mt-1 whitespace-pre-wrap text-stone-900">
                {tarjeta.reverso}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-700">
              {describirProximaRevision(tarjeta)}
            </span>
            <BotonEliminarConConfirmacion
              accion={accionEliminarTarjeta}
              campos={{ idMazo, idTarjeta: tarjeta.id }}
              mensajeConfirmacion="¿Eliminar esta tarjeta?"
              etiquetaAccesible={`Eliminar la tarjeta ${tarjeta.frente}`}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
