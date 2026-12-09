import { plainToInstance } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  validateSync,
} from 'class-validator';

class VariablesEntorno {
  @IsString()
  @IsNotEmpty()
  SUPABASE_URL!: string;

  @IsString()
  @IsNotEmpty()
  SUPABASE_JWT_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  SUPABASE_SERVICE_ROLE_KEY!: string;

  @IsString()
  @IsOptional()
  SUPABASE_ANON_KEY?: string;

  @IsString()
  @IsOptional()
  CORS_ORIGIN?: string;

  @IsString()
  @IsOptional()
  PORT?: string;

  /** Opcional: si falta, al importar hay que pegar la URL de YouTube. */
  @IsString()
  @IsOptional()
  YOUTUBE_API_KEY?: string;
}

export function validarEntorno(config: Record<string, unknown>) {
  const validado = plainToInstance(VariablesEntorno, config, {
    enableImplicitConversion: true,
  });
  const errores = validateSync(validado, { skipMissingProperties: false });
  if (errores.length > 0) {
    throw new Error(errores.toString());
  }
  return validado;
}
