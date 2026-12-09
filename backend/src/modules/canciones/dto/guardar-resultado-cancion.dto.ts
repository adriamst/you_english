import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  Max,
  Min,
} from 'class-validator';
import {
  DIFICULTADES_CANCION,
  DificultadCancion,
} from '../constants/dificultades-cancion.constants';

export class GuardarResultadoCancionDto {
  @IsIn(DIFICULTADES_CANCION, {
    message: `La dificultad debe ser una de: ${DIFICULTADES_CANCION.join(', ')}`,
  })
  dificultad!: DificultadCancion;

  @Type(() => Number)
  @IsInt({ message: 'La puntuación debe ser un entero' })
  @Min(-100000)
  @Max(1000000)
  puntuacion!: number;

  @Type(() => Number)
  @IsInt({ message: 'Los aciertos deben ser un entero' })
  @Min(0)
  @Max(100000)
  aciertos!: number;

  @Type(() => Number)
  @IsInt({ message: 'Los fallos deben ser un entero' })
  @Min(0)
  @Max(100000)
  fallos!: number;

  @IsBoolean({ message: 'completada debe ser booleano' })
  completada!: boolean;
}
