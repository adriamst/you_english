import type { LetraCancion } from '@you-english/shared';

export type HuecoPlano = {
  id: string;
  indiceLinea: number;
  indicePalabra: number;
  tInicio: number;
  tFin: number;
  texto: string;
};

/** Lista ordenada de huecos con ventana de tiempo hasta la siguiente palabra. */
export function extraerHuecos(letra: LetraCancion): HuecoPlano[] {
  const planos: {
    indiceLinea: number;
    indicePalabra: number;
    t: number;
    texto: string;
    esHueco: boolean;
  }[] = [];

  for (let i = 0; i < letra.lineas.length; i++) {
    const linea = letra.lineas[i];
    for (let j = 0; j < linea.palabras.length; j++) {
      const p = linea.palabras[j];
      planos.push({
        indiceLinea: i,
        indicePalabra: j,
        t: p.t,
        texto: p.texto,
        esHueco: Boolean(p.esHueco),
      });
    }
  }

  const huecos: HuecoPlano[] = [];
  for (let i = 0; i < planos.length; i++) {
    const actual = planos[i];
    if (!actual.esHueco) {
      continue;
    }
    const siguiente = planos[i + 1];
    const tFin = siguiente ? siguiente.t : actual.t + 2.5;
    huecos.push({
      id: `${actual.indiceLinea}-${actual.indicePalabra}`,
      indiceLinea: actual.indiceLinea,
      indicePalabra: actual.indicePalabra,
      tInicio: actual.t,
      tFin: Math.max(actual.t + 0.4, tFin),
      texto: actual.texto,
    });
  }
  return huecos;
}
