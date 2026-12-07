import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

function recortar({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

/** Campos de texto del formulario multipart; la foto llega aparte (campo "imagen"). */
export class CrearTarjetaDto {
  @Transform(recortar)
  @IsString({ message: 'El nombre debe ser texto' })
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(80, { message: 'El nombre admite máximo 80 caracteres' })
  nombre!: string;

  @IsOptional()
  @Transform(recortar)
  @IsString({ message: 'El significado debe ser texto' })
  @MaxLength(300, { message: 'El significado admite máximo 300 caracteres' })
  significado?: string;
}
