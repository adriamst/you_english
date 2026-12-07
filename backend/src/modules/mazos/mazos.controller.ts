import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UsuarioActual } from '../../auth/decorators/usuario-actual.decorator';
import { AutenticacionSupabaseGuard } from '../../auth/guards/autenticacion-supabase.guard';
import { CargaUtilJwt } from '../../auth/interfaces/carga-util-jwt.interface';
import { CrearMazoDto } from './dto/crear-mazo.dto';
import {
  MazoRespuestaDto,
  MazoResumenRespuestaDto,
} from './dto/mazo-respuesta.dto';
import { MazosService } from './mazos.service';

@Controller('mazos')
@UseGuards(AutenticacionSupabaseGuard)
export class MazosController {
  constructor(private readonly mazosService: MazosService) {}

  @Get()
  listar(
    @UsuarioActual() usuario: CargaUtilJwt,
  ): Promise<MazoResumenRespuestaDto[]> {
    return this.mazosService.listar(usuario.sub);
  }

  @Post()
  crear(
    @UsuarioActual() usuario: CargaUtilJwt,
    @Body() cuerpo: CrearMazoDto,
  ): Promise<MazoRespuestaDto> {
    return this.mazosService.crear(usuario.sub, cuerpo);
  }

  @Get(':idMazo')
  obtener(
    @UsuarioActual() usuario: CargaUtilJwt,
    @Param('idMazo', new ParseUUIDPipe()) idMazo: string,
  ): Promise<MazoRespuestaDto> {
    return this.mazosService.obtener(usuario.sub, idMazo);
  }

  @Delete(':idMazo')
  @HttpCode(204)
  eliminar(
    @UsuarioActual() usuario: CargaUtilJwt,
    @Param('idMazo', new ParseUUIDPipe()) idMazo: string,
  ): Promise<void> {
    return this.mazosService.eliminar(usuario.sub, idMazo);
  }
}
