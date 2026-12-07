import {
  TarjetaEjemploModelo as T,
  TemaEjemploModelo,
} from '../models/tema-ejemplo.model';

/**
 * Temas de ejemplo que cualquier usuario puede agregar a su cuenta.
 * Las ilustraciones viven en frontend/public/ejemplos/<clave>/<archivo>.svg
 * (se generan con frontend/scripts/generar-ejemplos.mjs a partir de este catálogo).
 */
export const CATALOGO_EJEMPLOS: TemaEjemploModelo[] = [
  new TemaEjemploModelo(
    'hogar',
    'Hogar',
    'Objetos y lugares de la casa.',
    [
      new T('bed', 'cama · I sleep in my bed every night.', 'cama', '🛏️'),
      new T('sofa', 'sofá · We watch TV on the sofa.', 'sofa', '🛋️'),
      new T('chair', 'silla · Please sit on that chair.', 'silla', '🪑'),
      new T('door', 'puerta · Close the door, please.', 'puerta', '🚪'),
      new T('window', 'ventana · Open the window, it is hot.', 'ventana', '🪟'),
      new T('shower', 'ducha · I take a shower in the morning.', 'ducha', '🚿'),
      new T('key', 'llave · I lost my house key.', 'llave', '🔑'),
      new T('broom', 'escoba · Use the broom to sweep the floor.', 'escoba', '🧹'),
    ],
  ),
  new TemaEjemploModelo(
    'comida',
    'Comida',
    'Alimentos de todos los días.',
    [
      new T('apple', 'manzana · An apple a day keeps the doctor away.', 'manzana', '🍎'),
      new T('banana', 'plátano · I eat a banana for breakfast.', 'platano', '🍌'),
      new T('bread', 'pan · Fresh bread smells great.', 'pan', '🍞'),
      new T('cheese', 'queso · Do you want cheese on your pizza?', 'queso', '🧀'),
      new T('egg', 'huevo · I would like two eggs, please.', 'huevo', '🥚'),
      new T('rice', 'arroz · Rice and beans are my favorite.', 'arroz', '🍚'),
      new T('milk', 'leche · A glass of milk, please.', 'leche', '🥛'),
      new T('chicken', 'pollo · We had chicken for dinner.', 'pollo', '🍗'),
    ],
  ),
  new TemaEjemploModelo(
    'animales',
    'Animales',
    'Mascotas y animales comunes.',
    [
      new T('dog', 'perro · My dog loves to play outside.', 'perro', '🐶'),
      new T('cat', 'gato · The cat is sleeping on the couch.', 'gato', '🐱'),
      new T('horse', 'caballo · She rides a horse every weekend.', 'caballo', '🐴'),
      new T('cow', 'vaca · The cow gives us milk.', 'vaca', '🐄'),
      new T('bird', 'pájaro · A bird is singing in the tree.', 'pajaro', '🐦'),
      new T('fish', 'pez · There is a fish in the bowl.', 'pez', '🐟'),
      new T('rabbit', 'conejo · The rabbit eats carrots.', 'conejo', '🐰'),
      new T('turtle', 'tortuga · A turtle moves very slowly.', 'tortuga', '🐢'),
    ],
  ),
];
