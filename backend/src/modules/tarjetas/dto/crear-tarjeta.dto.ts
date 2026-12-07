import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

function recortar({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class CrearTarjetaDto {
  @Transform(recortar)
  @IsString({ message: 'El frente debe ser texto' })
  @IsNotEmpty({ message: 'El frente es obligatorio' })
  @MaxLength(1000, { message: 'El frente admite máximo 1000 caracteres' })
  frente!: string;

  @Transform(recortar)
  @IsString({ message: 'El reverso debe ser texto' })
  @IsNotEmpty({ message: 'El reverso es obligatorio' })
  @MaxLength(1000, { message: 'El reverso admite máximo 1000 caracteres' })
  reverso!: string;
}
