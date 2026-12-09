'use client';

import type { CancionPartida } from '@you-english/shared';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Boton } from '@/components/ui/boton';
import { EnlaceBoton } from '@/components/ui/enlace-boton';
import { accionGuardarResultadoCancion } from '../actions/guardar-resultado-cancion';
import { extraerHuecos } from '../lib/extraer-huecos';
import { normalizarPalabra } from '../lib/normalizar-palabra';
import { PanelLetraHuecos } from './panel-letra-huecos';
import {
  ReproductorYoutube,
  type ControlReproductorYoutube,
} from './reproductor-youtube';

type Props = {
  partida: CancionPartida;
};

export function SesionCancion({ partida }: Props) {
  const playerRef = useRef<ControlReproductorYoutube>(null);
  const huecos = useMemo(
    () => extraerHuecos(partida.letra),
    [partida.letra],
  );

  const [indiceHueco, setIndiceHueco] = useState(0);
  const [escrito, setEscrito] = useState('');
  const [completados, setCompletados] = useState<Set<string>>(() => new Set());
  const [puntuacion, setPuntuacion] = useState(0);
  const [aciertos, setAciertos] = useState(0);
  const [fallos, setFallos] = useState(0);
  const [lineaActiva, setLineaActiva] = useState(0);
  const [terminada, setTerminada] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const guardadoRef = useRef(false);
  const pausadoPorHuecoRef = useRef(false);
  const statsRef = useRef({ puntuacion: 0, aciertos: 0, fallos: 0 });
  const indiceHuecoRef = useRef(0);

  const huecoActual = huecos[indiceHueco] ?? null;
  const progreso =
    huecos.length === 0
      ? 100
      : Math.round((completados.size / huecos.length) * 100);

  const finalizar = useCallback(
    async (completada: boolean) => {
      if (guardadoRef.current) {
        return;
      }
      guardadoRef.current = true;
      setTerminada(true);
      playerRef.current?.pause();
      setGuardando(true);
      const stats = statsRef.current;
      const resultado = await accionGuardarResultadoCancion({
        idCancion: partida.id,
        dificultad: partida.dificultad,
        puntuacion: stats.puntuacion,
        aciertos: stats.aciertos,
        fallos: stats.fallos,
        completada,
      });
      setGuardando(false);
      if (resultado.error) {
        setErrorGuardado(resultado.error);
      }
    },
    [partida.dificultad, partida.id],
  );

  useEffect(() => {
    if (terminada || !huecoActual) {
      return;
    }

    let marco = 0;
    const tick = () => {
      const control = playerRef.current;
      if (control?.estaListo()) {
        const t = control.obtenerTiempo();
        setLineaActiva(huecoActual.indiceLinea);
        if (t >= huecoActual.tFin && !pausadoPorHuecoRef.current) {
          control.pause();
          pausadoPorHuecoRef.current = true;
        }
      }
      marco = requestAnimationFrame(tick);
    };
    marco = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(marco);
  }, [huecoActual, terminada]);

  useEffect(() => {
    if (terminada || !huecoActual) {
      return;
    }

    const onKeyDown = (evento: KeyboardEvent) => {
      if (evento.metaKey || evento.ctrlKey || evento.altKey) {
        return;
      }
      const objetivo = normalizarPalabra(huecoActual.texto);

      if (evento.key === 'Backspace') {
        evento.preventDefault();
        setEscrito((prev) => prev.slice(0, -1));
        return;
      }

      if (evento.key.length !== 1) {
        return;
      }
      evento.preventDefault();

      setEscrito((prev) => {
        const siguiente = normalizarPalabra(prev + evento.key);
        if (!objetivo.startsWith(siguiente)) {
          statsRef.current.fallos += 1;
          statsRef.current.puntuacion = Math.max(
            0,
            statsRef.current.puntuacion - 1,
          );
          setFallos(statsRef.current.fallos);
          setPuntuacion(statsRef.current.puntuacion);
          return prev;
        }

        if (siguiente !== objetivo) {
          return prev + evento.key;
        }

        statsRef.current.aciertos += 1;
        statsRef.current.puntuacion += 10;
        setAciertos(statsRef.current.aciertos);
        setPuntuacion(statsRef.current.puntuacion);
        setCompletados((c) => {
          const n = new Set(c);
          n.add(huecoActual.id);
          return n;
        });
        pausadoPorHuecoRef.current = false;

        const siguienteIndice = indiceHuecoRef.current + 1;
        if (siguienteIndice >= huecos.length) {
          void finalizar(true);
          return '';
        }

        indiceHuecoRef.current = siguienteIndice;
        setIndiceHueco(siguienteIndice);
        playerRef.current?.play();
        return '';
      });
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finalizar, huecoActual, huecos.length, terminada]);

  if (huecos.length === 0) {
    return (
      <p className="text-stone-600">
        Esta canción no tiene huecos para la dificultad elegida.
      </p>
    );
  }

  if (terminada) {
    return (
      <div className="mx-auto max-w-lg space-y-4 rounded-lg border border-stone-200 bg-white p-6 text-center">
        <h2 className="text-2xl font-semibold text-stone-900">¡Listo!</h2>
        <p className="text-stone-600">
          Puntuación <strong>{puntuacion}</strong> · Aciertos{' '}
          <strong>{aciertos}</strong> · Fallos <strong>{fallos}</strong>
        </p>
        {guardando ? (
          <p className="text-sm text-stone-500">Guardando resultado…</p>
        ) : null}
        {errorGuardado ? (
          <p className="text-sm text-red-600">{errorGuardado}</p>
        ) : null}
        <div className="flex flex-wrap justify-center gap-2">
          <EnlaceBoton href={`/canciones/${partida.id}`}>
            Otra dificultad
          </EnlaceBoton>
          <EnlaceBoton href="/canciones" variante="secundario">
            Catálogo
          </EnlaceBoton>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm uppercase tracking-wide text-stone-500">
            {partida.dificultad} · {progreso}%
          </p>
          <p className="text-stone-700">
            Puntos {puntuacion} · Aciertos {aciertos} · Fallos {fallos}
          </p>
        </div>
        <Boton
          type="button"
          variante="secundario"
          onClick={() => playerRef.current?.play()}
        >
          Reanudar vídeo
        </Boton>
      </div>

      <ReproductorYoutube ref={playerRef} youtubeId={partida.youtubeId} />

      <p className="text-sm text-stone-500">
        Escribe la palabra del hueco activo. Si te atrasas, el vídeo se pausa
        hasta que aciertes.
      </p>

      <PanelLetraHuecos
        letra={partida.letra}
        indiceLineaActiva={lineaActiva}
        huecoActivo={
          huecoActual
            ? {
                indiceLinea: huecoActual.indiceLinea,
                indicePalabra: huecoActual.indicePalabra,
              }
            : null
        }
        escrito={escrito}
        completados={completados}
      />
    </div>
  );
}
