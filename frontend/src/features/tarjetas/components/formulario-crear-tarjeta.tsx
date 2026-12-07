'use client';

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { AreaTexto } from '@/components/ui/area-texto';
import { Boton } from '@/components/ui/boton';
import { Entrada } from '@/components/ui/entrada';
import { accionCrearTarjeta } from '../actions/crear-tarjeta';

type Props = {
  idMazo: string;
};

/**
 * Solo recoge los datos y los envía: la validación final, el procesado de la
 * foto y el guardado los hace el backend.
 */
export function FormularioCrearTarjeta({ idMazo }: Props) {
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const [guardando, iniciarTransicion] = useTransition();
  const entradaArchivo = useRef<HTMLInputElement>(null);

  // Libera la URL temporal de la vista previa cuando cambia o al desmontar.
  useEffect(() => {
    return () => {
      if (vistaPrevia) {
        URL.revokeObjectURL(vistaPrevia);
      }
    };
  }, [vistaPrevia]);

  function alElegirFoto(evento: ChangeEvent<HTMLInputElement>) {
    const elegido = evento.target.files?.[0] ?? null;
    setVistaPrevia(elegido ? URL.createObjectURL(elegido) : null);
    setError(null);
    setExito(null);
  }

  function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const datos = new FormData(formulario);
    datos.set('idMazo', idMazo);

    setError(null);
    setExito(null);

    iniciarTransicion(async () => {
      const resultado = await accionCrearTarjeta({}, datos);
      if (resultado.error) {
        // Se conserva lo escrito y la foto elegida para poder corregir.
        setError(resultado.error);
        return;
      }
      formulario.reset();
      setVistaPrevia(null);
      if (entradaArchivo.current) {
        entradaArchivo.current.value = '';
      }
      setExito(resultado.success ?? 'Tarjeta guardada');
    });
  }

  return (
    <form
      onSubmit={alEnviar}
      className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5"
    >
      <h2 className="text-lg font-semibold text-stone-900">Nueva tarjeta</h2>

      <div className="grid gap-5 sm:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        <label className="relative block cursor-pointer">
          <input
            ref={entradaArchivo}
            type="file"
            name="imagen"
            accept="image/*"
            onChange={alElegirFoto}
            disabled={guardando}
            className="peer sr-only"
            aria-label="Foto de la tarjeta"
          />
          <span className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 text-center text-sm text-stone-600 transition hover:border-teal-600 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-700">
            {vistaPrevia ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vistaPrevia}
                alt="Vista previa de la foto elegida"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="px-4">
                <strong className="block text-stone-900">Elige una foto</strong>
                Toca aquí para subirla o tomarla
              </span>
            )}
          </span>
        </label>

        <div className="flex flex-col gap-4">
          <Entrada
            etiqueta="Nombre"
            name="nombre"
            placeholder="Ej. sofa"
            maxLength={80}
            required
          />
          <AreaTexto
            etiqueta="Significado o comentario (opcional)"
            name="significado"
            placeholder="Ej. sofá · We watch TV on the sofa."
            maxLength={300}
            className="min-h-20"
          />
        </div>
      </div>

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      {exito ? (
        <p className="text-sm text-teal-700" role="status">
          {exito}
        </p>
      ) : null}
      <Boton type="submit" disabled={guardando} className="self-start">
        {guardando ? 'Guardando…' : 'Guardar tarjeta'}
      </Boton>
    </form>
  );
}
