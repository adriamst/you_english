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
import { CrearTarjetaDto } from './dto/crear-tarjeta.dto';
import { RegistrarRepasoDto } from './dto/registrar-repaso.dto';
import { TarjetaRespuestaDto } from './dto/tarjeta-respuesta.dto';
import { TarjetasService } from './tarjetas.service';

@Controller('mazos/:idMazo/tarjetas')
@UseGuards(AutenticacionSupabaseGuard)
export class TarjetasController {
  constructor(private readonly tarjetasService: TarjetasService) {}

  @Get()
  listar(
    @UsuarioActual() usuario: CargaUtilJwt,
    @Param('idMazo', new ParseUUIDPipe()) idMazo: string,
  ): Promise<TarjetaRespuestaDto[]> {
    return this.tarjetasService.listar(usuario.sub, idMazo);
  }

  @Get('pendientes')
  listarPendientes(
    @UsuarioActual() usuario: CargaUtilJwt,
    @Param('idMazo', new ParseUUIDPipe()) idMazo: string,
  ): Promise<TarjetaRespuestaDto[]> {
    return this.tarjetasService.listarPendientes(usuario.sub, idMazo);
  }

  @Post()
  crear(
    @UsuarioActual() usuario: CargaUtilJwt,
    @Param('idMazo', new ParseUUIDPipe()) idMazo: string,
    @Body() cuerpo: CrearTarjetaDto,
  ): Promise<TarjetaRespuestaDto> {
    return this.tarjetasService.crear(usuario.sub, idMazo, cuerpo);
  }

  @Delete(':idTarjeta')
  @HttpCode(204)
  eliminar(
    @UsuarioActual() usuario: CargaUtilJwt,
    @Param('idMazo', new ParseUUIDPipe()) idMazo: string,
    @Param('idTarjeta', new ParseUUIDPipe()) idTarjeta: string,
  ): Promise<void> {
    return this.tarjetasService.eliminar(usuario.sub, idMazo, idTarjeta);
  }

  @Post(':idTarjeta/repasos')
  @HttpCode(200)
  registrarRepaso(
    @UsuarioActual() usuario: CargaUtilJwt,
    @Param('idMazo', new ParseUUIDPipe()) idMazo: string,
    @Param('idTarjeta', new ParseUUIDPipe()) idTarjeta: string,
    @Body() cuerpo: RegistrarRepasoDto,
  ): Promise<TarjetaRespuestaDto> {
    return this.tarjetasService.registrarRepaso(
      usuario.sub,
      idMazo,
      idTarjeta,
      cuerpo.calidad,
    );
  }
}
