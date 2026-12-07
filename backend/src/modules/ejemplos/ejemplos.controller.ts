import {
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UsuarioActual } from '../../auth/decorators/usuario-actual.decorator';
import { AutenticacionSupabaseGuard } from '../../auth/guards/autenticacion-supabase.guard';
import { CargaUtilJwt } from '../../auth/interfaces/carga-util-jwt.interface';
import { MazoRespuestaDto } from '../mazos/dto/mazo-respuesta.dto';
import { TemaEjemploRespuestaDto } from './dto/tema-ejemplo-respuesta.dto';
import { EjemplosService } from './ejemplos.service';

@Controller('ejemplos-tarjetas')
@UseGuards(AutenticacionSupabaseGuard)
export class EjemplosController {
  constructor(private readonly ejemplosService: EjemplosService) {}

  @Get()
  listar(
    @UsuarioActual() usuario: CargaUtilJwt,
  ): Promise<TemaEjemploRespuestaDto[]> {
    return this.ejemplosService.listar(usuario.sub);
  }

  @Post(':clave/importar')
  @HttpCode(201)
  importar(
    @UsuarioActual() usuario: CargaUtilJwt,
    @Param('clave') clave: string,
  ): Promise<MazoRespuestaDto> {
    return this.ejemplosService.importar(usuario.sub, clave);
  }
}
