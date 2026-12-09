'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';

export type ControlReproductorYoutube = {
  play: () => void;
  pause: () => void;
  obtenerTiempo: () => number;
  estaListo: () => boolean;
};

type Props = {
  youtubeId: string;
  onListo?: () => void;
  onEstado?: (reproduciendo: boolean) => void;
};

type YtPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  getCurrentTime: () => number;
  getPlayerState: () => number;
  destroy: () => void;
};

declare global {
  interface Window {
    YT?: {
      Player: new (
        elemento: HTMLElement,
        opciones: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: () => void;
            onStateChange?: (evento: { data: number }) => void;
          };
        },
      ) => YtPlayer;
      PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let promesaApi: Promise<void> | null = null;

function cargarApiYoutube(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }
  if (window.YT?.Player) {
    return Promise.resolve();
  }
  if (promesaApi) {
    return promesaApi;
  }
  promesaApi = new Promise((resolve) => {
    const previo = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previo?.();
      resolve();
    };
    if (!document.querySelector('script[data-youtube-api]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.dataset.youtubeApi = '1';
      document.body.appendChild(script);
    }
  });
  return promesaApi;
}

export const ReproductorYoutube = forwardRef<ControlReproductorYoutube, Props>(
  function ReproductorYoutube({ youtubeId, onListo, onEstado }, ref) {
    const contenedorRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<YtPlayer | null>(null);
    const listoRef = useRef(false);

    useImperativeHandle(ref, () => ({
      play: () => playerRef.current?.playVideo(),
      pause: () => playerRef.current?.pauseVideo(),
      obtenerTiempo: () => playerRef.current?.getCurrentTime() ?? 0,
      estaListo: () => listoRef.current,
    }));

    useEffect(() => {
      let cancelado = false;

      async function montar() {
        await cargarApiYoutube();
        if (cancelado || !contenedorRef.current || !window.YT) {
          return;
        }
        playerRef.current?.destroy();
        playerRef.current = new window.YT.Player(contenedorRef.current, {
          videoId: youtubeId,
          playerVars: {
            rel: 0,
            modestbranding: 1,
            controls: 1,
            playsinline: 1,
          },
          events: {
            onReady: () => {
              listoRef.current = true;
              onListo?.();
            },
            onStateChange: (evento) => {
              const playing = window.YT?.PlayerState.PLAYING;
              onEstado?.(evento.data === playing);
            },
          },
        });
      }

      void montar();
      return () => {
        cancelado = true;
        listoRef.current = false;
        playerRef.current?.destroy();
        playerRef.current = null;
      };
    }, [youtubeId, onListo, onEstado]);

    return (
      <div className="aspect-video w-full overflow-hidden rounded-lg bg-stone-900">
        <div ref={contenedorRef} className="h-full w-full" />
      </div>
    );
  },
);
