import { IsIn } from 'class-validator';
import {
  CALIDADES_REPASO,
  CalidadRepaso,
} from '../constants/calidades-repaso.constants';

export class RegistrarRepasoDto {
  @IsIn(CALIDADES_REPASO, {
    message: `La calidad debe ser una de: ${CALIDADES_REPASO.join(', ')}`,
  })
  calidad!: CalidadRepaso;
}
