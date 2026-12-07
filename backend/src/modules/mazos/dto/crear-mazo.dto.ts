import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

function recortar({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class CrearMazoDto {
  @Transform(recortar)
  @IsString({ message: 'El nombre debe ser texto' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(80, { message: 'El nombre admite máximo 80 caracteres' })
  nombre!: string;

  @Transform(recortar)
  @IsOptional()
  @IsString({ message: 'La descripción debe ser texto' })
  @MaxLength(300, { message: 'La descripción admite máximo 300 caracteres' })
  descripcion?: string;
}
