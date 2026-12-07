import type { Tarjeta } from '@you-english/shared';
import { accionEliminarTarjeta } from '../actions/eliminar-tarjeta';
import { BotonEliminarConConfirmacion } from './boton-eliminar-confirmacion';
import { TarjetaVolteable } from './tarjeta-volteable';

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
        <p className="font-medium text-stone-900">Este tema está vacío</p>
        <p className="mt-1 text-sm text-stone-600">
          Agrega tu primera tarjeta con el formulario de arriba.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {tarjetas.map((tarjeta) => (
        <li key={tarjeta.id} className="flex flex-col gap-2">
          <TarjetaVolteable
            nombre={tarjeta.nombre}
            significado={tarjeta.significado}
            imagenUrl={tarjeta.imagenUrl}
          />
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-700">
              {describirProximaRevision(tarjeta)}
            </span>
            <BotonEliminarConConfirmacion
              accion={accionEliminarTarjeta}
              campos={{ idMazo, idTarjeta: tarjeta.id }}
              mensajeConfirmacion={`¿Eliminar la tarjeta "${tarjeta.nombre}"?`}
              etiquetaAccesible={`Eliminar la tarjeta ${tarjeta.nombre}`}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
