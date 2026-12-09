export type IconoActividad = 'tarjetas' | 'canciones' | 'mas';

export type Actividad = {
  id: string;
  titulo: string;
  descripcion: string;
  icono: IconoActividad;
  /** Ruta de la actividad. `null` mientras no esté disponible. */
  href: string | null;
  estado: 'disponible' | 'proximamente';
};

/**
 * Única fuente de verdad de las actividades de la plataforma.
 * Para sumar una nueva: agrégala aquí y crea su ruta en `app/(protected)/`.
 */
export const CATALOGO_ACTIVIDADES: Actividad[] = [
  {
    id: 'tarjetas',
    titulo: 'Tarjetas Anki',
    descripcion:
      'Crea temas (Hogar, Comida…) con tarjetas de foto, nombre y significado. La repetición espaciada te las muestra justo cuando estás por olvidarlas.',
    icono: 'tarjetas',
    href: '/tarjetas',
    estado: 'disponible',
  },
  {
    id: 'canciones',
    titulo: 'Canciones con teclado',
    descripcion:
      'Mira videos de tus canciones favoritas y escribe la letra mientras suenan para entrenar el oído y la ortografía.',
    icono: 'canciones',
    href: '/canciones',
    estado: 'disponible',
  },
  {
    id: 'mas',
    titulo: 'Y más por venir',
    descripcion:
      'La plataforma sigue creciendo: nuevas actividades se irán sumando aquí.',
    icono: 'mas',
    href: null,
    estado: 'proximamente',
  },
];
