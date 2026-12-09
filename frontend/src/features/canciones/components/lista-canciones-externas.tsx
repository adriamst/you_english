'use client';

import type { CancionExterna } from '@you-english/shared';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Boton } from '@/components/ui/boton';
import { accionImportarCancion } from '../actions/importar-cancion';

type Props = {
  resultados: CancionExterna[];
  error?: string;
};

export function ListaCancionesExternas({ resultados, error }: Props) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const [importandoId, setImportandoId] = useState<number | null>(null);
  const [urls, setUrls] = useState<Record<number, string>>({});
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  if (error) {
    return (
      <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </p>
    );
  }

  if (resultados.length === 0) {
    return (
      <p className="text-sm text-stone-600">
        No hay letras sincronizadas en línea para esa búsqueda.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {errorLocal ? (
        <p className="text-sm text-red-600">{errorLocal}</p>
      ) : null}
      <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
        {resultados.map((item) => (
          <li key={item.idLrclib} className="space-y-3 px-4 py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-stone-900">
                  {item.titulo}
                </p>
                <p className="text-sm text-stone-600">
                  {item.artista}
                  {item.album ? ` · ${item.album}` : ''}
                </p>
                <p className="text-xs text-stone-400">
                  {item.duracionSegundos}s · letra sincronizada
                </p>
              </div>
              <Boton
                type="button"
                disabled={pendiente}
                onClick={() => {
                  setErrorLocal(null);
                  const youtubeUrlOId = item.requiereYoutubeManual
                    ? urls[item.idLrclib]
                    : undefined;
                  if (item.requiereYoutubeManual && !youtubeUrlOId?.trim()) {
                    setErrorLocal(
                      'Pega el enlace de YouTube de esa canción y vuelve a pulsar Agregar',
                    );
                    return;
                  }
                  setImportandoId(item.idLrclib);
                  iniciar(async () => {
                    const r = await accionImportarCancion({
                      idLrclib: item.idLrclib,
                      youtubeUrlOId,
                    });
                    setImportandoId(null);
                    if (r.error || !r.idCancion) {
                      setErrorLocal(r.error ?? 'No se pudo importar');
                      return;
                    }
                    router.push(`/canciones/${r.idCancion}`);
                    router.refresh();
                  });
                }}
              >
                {pendiente && importandoId === item.idLrclib
                  ? 'Importando…'
                  : 'Agregar y jugar'}
              </Boton>
            </div>

            {item.requiereYoutubeManual ? (
              <div className="space-y-1">
                <label
                  className="block text-sm text-stone-600"
                  htmlFor={`yt-${item.idLrclib}`}
                >
                  Enlace o ID de YouTube
                </label>
                <input
                  id={`yt-${item.idLrclib}`}
                  type="text"
                  value={urls[item.idLrclib] ?? ''}
                  onChange={(e) =>
                    setUrls((prev) => ({
                      ...prev,
                      [item.idLrclib]: e.target.value,
                    }))
                  }
                  placeholder="https://www.youtube.com/watch?v=…"
                  className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
