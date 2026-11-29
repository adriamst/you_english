import { Controller, Get, UseGuards } from '@nestjs/common';
import { UsuarioActual } from '../../auth/decorators/usuario-actual.decorator';
import { AutenticacionSupabaseGuard } from '../../auth/guards/autenticacion-supabase.guard';
import { CargaUtilJwt } from '../../auth/interfaces/carga-util-jwt.interface';
import { YoRespuestaDto } from './dto/yo-respuesta.dto';
import { UsuariosService } from './usuarios.service';

@Controller('users')
@UseGuards(AutenticacionSupabaseGuard)
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get('me')
  obtenerYo(@UsuarioActual() usuario: CargaUtilJwt): Promise<YoRespuestaDto> {
    return this.usuariosService.obtenerYo(usuario.sub);
  }
}
