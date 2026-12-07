import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Put,
  UseGuards,
} from '@nestjs/common';
import { UsuarioActual } from '../../auth/decorators/usuario-actual.decorator';
import { AutenticacionSupabaseGuard } from '../../auth/guards/autenticacion-supabase.guard';
import { CargaUtilJwt } from '../../auth/interfaces/carga-util-jwt.interface';
import { PERMISO_GESTIONAR_PERMISOS } from './constants/permisos.constants';
import { RequierePermiso } from './decorators/requiere-permiso.decorator';
import { ActualizarPermisosUsuarioDto } from './dto/actualizar-permisos-usuario.dto';
import {
  AdministracionPermisosRespuestaDto,
  MisPermisosRespuestaDto,
  UsuarioPermisosRespuestaDto,
} from './dto/permisos-respuesta.dto';
import { PermisosGuard } from './guards/permisos.guard';
import { PermisosService } from './permisos.service';

@Controller('permisos')
@UseGuards(AutenticacionSupabaseGuard, PermisosGuard)
export class PermisosController {
  constructor(private readonly permisosService: PermisosService) {}

  @Get('mios')
  obtenerMisPermisos(
    @UsuarioActual() usuario: CargaUtilJwt,
  ): Promise<MisPermisosRespuestaDto> {
    return this.permisosService.obtenerMisPermisos(usuario.sub);
  }

  @Get('administracion')
  @RequierePermiso(PERMISO_GESTIONAR_PERMISOS)
  obtenerAdministracion(): Promise<AdministracionPermisosRespuestaDto> {
    return this.permisosService.obtenerAdministracion();
  }

  @Put('usuarios/:idUsuario')
  @RequierePermiso(PERMISO_GESTIONAR_PERMISOS)
  actualizarPermisosDeUsuario(
    @UsuarioActual() actor: CargaUtilJwt,
    @Param('idUsuario', new ParseUUIDPipe()) idUsuario: string,
    @Body() cuerpo: ActualizarPermisosUsuarioDto,
  ): Promise<UsuarioPermisosRespuestaDto> {
    return this.permisosService.actualizarPermisosDeUsuario(
      actor.sub,
      idUsuario,
      cuerpo.permisos,
    );
  }
}
