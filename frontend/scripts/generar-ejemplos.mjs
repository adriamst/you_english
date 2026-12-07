// Genera las ilustraciones de los temas de ejemplo en public/ejemplos/<tema>/<archivo>.svg
// a partir del catálogo del backend (una tarjeta = un emoji sobre un fondo suave).
//
// Uso (desde frontend/): node scripts/generar-ejemplos.mjs

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const rutaCatalogo = join(
  aqui,
  '../../backend/src/modules/ejemplos/constants/catalogo-ejemplos.constants.ts',
);
const carpetaSalida = join(aqui, '../public/ejemplos');

const FONDOS = ['#ccfbf1', '#fef3c7', '#e0f2fe', '#fce7f3', '#ede9fe', '#dcfce7', '#ffedd5', '#fee2e2'];

const codigo = readFileSync(rutaCatalogo, 'utf8');

const patron = /new TemaEjemploModelo\(\s*'([^']+)'|new T\(\s*'(?:[^'\\]|\\.)*',\s*'(?:[^'\\]|\\.)*',\s*'([^']+)',\s*'([^']+)'\s*\)/g;

let claveActual = null;
let indice = 0;
let total = 0;

for (const coincidencia of codigo.matchAll(patron)) {
  const [, claveTema, archivo, emoji] = coincidencia;
  if (claveTema) {
    claveActual = claveTema;
    indice = 0;
    mkdirSync(join(carpetaSalida, claveActual), { recursive: true });
    continue;
  }
  const fondo = FONDOS[indice % FONDOS.length];
  indice += 1;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300" role="img">
  <rect width="400" height="300" fill="${fondo}"/>
  <text x="200" y="165" font-size="150" text-anchor="middle" dominant-baseline="middle" font-family="'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif">${emoji}</text>
</svg>
`;
  writeFileSync(join(carpetaSalida, claveActual, `${archivo}.svg`), svg);
  total += 1;
}

console.log(`Ilustraciones generadas: ${total}`);
