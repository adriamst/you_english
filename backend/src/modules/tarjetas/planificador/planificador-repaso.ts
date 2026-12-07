import { CalidadRepaso } from '../constants/calidades-repaso.constants';
import { ProgramacionTarjetaModelo } from '../models/programacion-tarjeta.model';

const FACILIDAD_MINIMA = 1.3;
const MINUTOS_REPETIR = 10;
const MS_MINUTO = 60 * 1000;
const MS_DIA = 24 * 60 * MS_MINUTO;

/**
 * Repetición espaciada simplificada (variante de SM-2, estilo Anki).
 * Es una función pura: no toca base de datos ni HTTP.
 */
export class PlanificadorRepaso {
  static calcular(
    actual: Pick<
      ProgramacionTarjetaModelo,
      'facilidad' | 'intervaloDias' | 'repeticiones'
    >,
    calidad: CalidadRepaso,
    ahora: Date,
  ): ProgramacionTarjetaModelo {
    const { facilidad, intervaloDias, repeticiones } = actual;

    if (calidad === 'otra_vez') {
      return new ProgramacionTarjetaModelo(
        Math.max(FACILIDAD_MINIMA, facilidad - 0.2),
        0,
        0,
        new Date(ahora.getTime() + MINUTOS_REPETIR * MS_MINUTO),
      );
    }

    let nuevaFacilidad = facilidad;
    let nuevoIntervalo: number;

    if (calidad === 'dificil') {
      nuevaFacilidad = Math.max(FACILIDAD_MINIMA, facilidad - 0.15);
      nuevoIntervalo =
        repeticiones === 0 ? 1 : Math.max(1, Math.round(intervaloDias * 1.2));
    } else if (calidad === 'bien') {
      if (repeticiones === 0) {
        nuevoIntervalo = 1;
      } else if (repeticiones === 1) {
        nuevoIntervalo = 3;
      } else {
        nuevoIntervalo = Math.max(1, Math.round(intervaloDias * facilidad));
      }
    } else {
      nuevaFacilidad = facilidad + 0.15;
      nuevoIntervalo =
        repeticiones === 0
          ? 4
          : Math.max(1, Math.round(intervaloDias * facilidad * 1.3));
    }

    return new ProgramacionTarjetaModelo(
      Math.round(nuevaFacilidad * 100) / 100,
      nuevoIntervalo,
      repeticiones + 1,
      new Date(ahora.getTime() + nuevoIntervalo * MS_DIA),
    );
  }
}
