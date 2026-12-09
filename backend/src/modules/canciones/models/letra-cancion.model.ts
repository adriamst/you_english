export type PalabraLetraModelo = {
  t: number;
  texto: string;
  esHueco?: boolean;
};

export type LineaLetraModelo = {
  t: number;
  texto: string;
  palabras: PalabraLetraModelo[];
};

export type LetraCancionModelo = {
  lineas: LineaLetraModelo[];
};
