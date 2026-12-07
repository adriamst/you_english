'use client';

import type { FormEvent } from 'react';
import { Boton } from '@/components/ui/boton';

type Props = {
  accion: (formData: FormData) => Promise<void>;
  campos: Record<string, string>;
  mensajeConfirmacion: string;
  etiqueta?: string;
  etiquetaAccesible?: string;
};

/** Botón de borrado que pide confirmación antes de enviar la server action. */
export function BotonEliminarConConfirmacion({
  accion,
  campos,
  mensajeConfirmacion,
  etiqueta = 'Eliminar',
  etiquetaAccesible,
}: Props) {
  function alEnviar(evento: FormEvent<HTMLFormElement>) {
    if (!window.confirm(mensajeConfirmacion)) {
      evento.preventDefault();
    }
  }

  return (
    <form action={accion} onSubmit={alEnviar}>
      {Object.entries(campos).map(([nombre, valor]) => (
        <input key={nombre} type="hidden" name={nombre} value={valor} />
      ))}
      <Boton
        type="submit"
        variante="peligro"
        className="px-3 py-1.5"
        aria-label={etiquetaAccesible}
      >
        {etiqueta}
      </Boton>
    </form>
  );
}
