'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { Boton } from '@/components/ui/boton';

type Props = {
  valorInicial?: string;
};

export function BuscadorCanciones({ valorInicial = '' }: Props) {
  const router = useRouter();
  const [texto, setTexto] = useState(valorInicial);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const q = texto.trim();
    if (q) {
      router.push(`/canciones?q=${encodeURIComponent(q)}`);
    } else {
      router.push('/canciones');
    }
  }

  return (
    <form
      onSubmit={enviar}
      role="search"
      className="flex flex-wrap items-stretch gap-2"
    >
      <label className="sr-only" htmlFor="busqueda-canciones">
        Buscar canciones
      </label>
      <div className="relative min-w-[12rem] flex-1">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-stone-400"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
          </svg>
        </span>
        <input
          id="busqueda-canciones"
          name="q"
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por título o artista…"
          autoComplete="off"
          className="w-full rounded-md border border-stone-300 bg-white py-2.5 pl-10 pr-3 text-stone-900 placeholder:text-stone-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
        />
      </div>
      <Boton type="submit">Buscar</Boton>
      {valorInicial ? (
        <Boton
          type="button"
          variante="secundario"
          onClick={() => {
            setTexto('');
            router.push('/canciones');
          }}
        >
          Limpiar
        </Boton>
      ) : null}
    </form>
  );
}
