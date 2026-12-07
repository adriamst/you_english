import { ArrayMaxSize, IsArray, IsString } from 'class-validator';

export class ActualizarPermisosUsuarioDto {
  @IsArray({ message: 'permisos debe ser una lista' })
  @ArrayMaxSize(100, { message: 'Demasiados permisos' })
  @IsString({ each: true, message: 'Cada permiso debe ser texto' })
  permisos!: string[];
}
