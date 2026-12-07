import type { MazoResumen } from '@you-english/shared';
import { EnlaceBoton } from '@/components/ui/enlace-boton';
import { accionEliminarMazo } from '../actions/eliminar-mazo';
import { BotonEliminarConConfirmacion } from './boton-eliminar-confirmacion';

type Props = {
  mazos: MazoResumen[];
};

function textoTarjetas(total: number): string {
  return total === 1 ? '1 tarjeta' : `${total} tarjetas`;
}

export function ListaMazos({ mazos }: Props) {
  if (mazos.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center">
        <p className="font-medium text-stone-900">Todavía no tienes temas</p>
        <p className="mt-1 text-sm text-stone-600">
          Crea tu primer tema (por ejemplo «Hogar») o agrega uno de los temas de ejemplo.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {mazos.map((mazo) => (
        <li
          key={mazo.id}
          className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5"
        >
          <div>
            <h3 className="text-lg font-semibold text-stone-900">
              {mazo.nombre}
            </h3>
            {mazo.descripcion ? (
              <p className="mt-1 text-sm text-stone-600">{mazo.descripcion}</p>
            ) : null}
          </div>

          <dl className="flex gap-6 text-sm">
            <div>
              <dt className="text-stone-500">Total</dt>
              <dd className="font-medium text-stone-900">
                {textoTarjetas(mazo.totalTarjetas)}
              </dd>
            </div>
            <div>
              <dt className="text-stone-500">Por repasar</dt>
              <dd
                className={
                  mazo.pendientes > 0
                    ? 'font-semibold text-teal-700'
                    : 'font-medium text-stone-900'
                }
              >
                {mazo.pendientes}
              </dd>
            </div>
          </dl>

          <div className="mt-auto flex flex-wrap items-center gap-2">
            {mazo.pendientes > 0 ? (
              <EnlaceBoton href={`/tarjetas/${mazo.id}/estudiar`}>
                Estudiar ({mazo.pendientes})
              </EnlaceBoton>
            ) : null}
            <EnlaceBoton
              href={`/tarjetas/${mazo.id}`}
              variante={mazo.pendientes > 0 ? 'secundario' : 'primario'}
            >
              {mazo.totalTarjetas === 0 ? 'Agregar tarjetas' : 'Abrir tema'}
            </EnlaceBoton>
            <BotonEliminarConConfirmacion
              accion={accionEliminarMazo}
              campos={{ idMazo: mazo.id }}
              mensajeConfirmacion={`¿Eliminar el tema "${mazo.nombre}" y todas sus tarjetas?`}
              etiquetaAccesible={`Eliminar el tema ${mazo.nombre}`}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
