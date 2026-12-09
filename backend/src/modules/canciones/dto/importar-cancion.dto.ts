import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

function recortar({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class ImportarCancionDto {
  @Type(() => Number)
  @IsInt({ message: 'idLrclib debe ser un entero' })
  @Min(1)
  @Max(Number.MAX_SAFE_INTEGER)
  idLrclib!: number;

  /** URL o id de YouTube si no hay API key / sugerencia. */
  @Transform(recortar)
  @IsOptional()
  @IsString()
  @MaxLength(200)
  youtubeUrlOId?: string;
}
