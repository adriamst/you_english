import { LetraCancionModelo } from '../models/letra-cancion.model';

type LineaCruda = { t: number; texto: string };

/**
 * Convierte LRC (tiempos por línea) a letra con palabras.
 * Los tiempos de palabra se estiman repartiendo el intervalo hasta la siguiente línea.
 */
export function parsearLrcALetra(lrc: string): LetraCancionModelo {
  const lineasCrudas: LineaCruda[] = [];
  const re = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]\s*(.*)$/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(lrc)) !== null) {
    const min = Number(m[1]);
    const seg = Number(m[2]);
    const frac = m[3] ? Number(m[3].padEnd(3, '0').slice(0, 3)) / 1000 : 0;
    const texto = (m[4] ?? '').trim();
    if (!texto) {
      continue;
    }
    lineasCrudas.push({ t: min * 60 + seg + frac, texto });
  }

  lineasCrudas.sort((a, b) => a.t - b.t);

  const lineas = lineasCrudas.map((linea, i) => {
    const siguiente = lineasCrudas[i + 1];
    const tFin = siguiente ? siguiente.t : linea.t + 3;
    const palabrasTexto = linea.texto.split(/\s+/).filter(Boolean);
    const n = Math.max(palabrasTexto.length, 1);
    const duracion = Math.max(tFin - linea.t, 0.4);
    const palabras = palabrasTexto.map((texto, j) => ({
      t: Number((linea.t + (duracion * j) / n).toFixed(3)),
      texto,
    }));
    return {
      t: linea.t,
      texto: linea.texto,
      palabras,
    };
  });

  return { lineas };
}

/** Extrae el id de un enlace o id crudo de YouTube. */
export function extraerYoutubeId(entrada: string): string | null {
  const crudo = entrada.trim();
  if (/^[\w-]{11}$/.test(crudo)) {
    return crudo;
  }
  try {
    const url = new URL(crudo);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id && /^[\w-]{11}$/.test(id) ? id : null;
    }
    const v = url.searchParams.get('v');
    if (v && /^[\w-]{11}$/.test(v)) {
      return v;
    }
    const partes = url.pathname.split('/');
    const embed = partes.indexOf('embed');
    if (embed >= 0 && partes[embed + 1] && /^[\w-]{11}$/.test(partes[embed + 1])) {
      return partes[embed + 1];
    }
  } catch {
    return null;
  }
  return null;
}
