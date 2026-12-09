import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UsuarioActual } from '../../auth/decorators/usuario-actual.decorator';
import { AutenticacionSupabaseGuard } from '../../auth/guards/autenticacion-supabase.guard';
import { CargaUtilJwt } from '../../auth/interfaces/carga-util-jwt.interface';
import { CancionesService } from './canciones.service';
import { CancionExternaRespuestaDto } from './dto/cancion-externa-respuesta.dto';
import {
  CancionPartidaRespuestaDto,
  CancionResumenRespuestaDto,
  ResultadoCancionRespuestaDto,
} from './dto/cancion-respuesta.dto';
import { GuardarResultadoCancionDto } from './dto/guardar-resultado-cancion.dto';
import { ImportarCancionDto } from './dto/importar-cancion.dto';

@Controller('canciones')
@UseGuards(AutenticacionSupabaseGuard)
export class CancionesController {
  constructor(private readonly cancionesService: CancionesService) {}

  @Get()
  listar(
    @Query('q') textoBusqueda?: string,
  ): Promise<CancionResumenRespuestaDto[]> {
    return this.cancionesService.listar(textoBusqueda);
  }

  @Get('buscar-externas')
  buscarExternas(
    @Query('q') textoBusqueda?: string,
  ): Promise<CancionExternaRespuestaDto[]> {
    return this.cancionesService.buscarExternas(textoBusqueda);
  }

  @Post('importar')
  importar(
    @Body() cuerpo: ImportarCancionDto,
  ): Promise<CancionResumenRespuestaDto> {
    return this.cancionesService.importar(cuerpo);
  }

  @Get(':idCancion')
  obtenerPartida(
    @Param('idCancion', new ParseUUIDPipe()) idCancion: string,
    @Query('dificultad') dificultad?: string,
  ): Promise<CancionPartidaRespuestaDto> {
    return this.cancionesService.obtenerPartida(idCancion, dificultad);
  }

  @Post(':idCancion/resultados')
  guardarResultado(
    @UsuarioActual() usuario: CargaUtilJwt,
    @Param('idCancion', new ParseUUIDPipe()) idCancion: string,
    @Body() cuerpo: GuardarResultadoCancionDto,
  ): Promise<ResultadoCancionRespuestaDto> {
    return this.cancionesService.guardarResultado(
      usuario.sub,
      idCancion,
      cuerpo,
    );
  }
}
