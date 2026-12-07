import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CargaUtilJwt } from '../../../auth/interfaces/carga-util-jwt.interface';
import { CLAVE_PERMISOS_REQUERIDOS } from '../decorators/requiere-permiso.decorator';
import { PermisosService } from '../permisos.service';

/** Debe ejecutarse DESPUÉS de AutenticacionSupabaseGuard (necesita request.user). */
@Injectable()
export class PermisosGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permisosService: PermisosService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requeridos = this.reflector.getAllAndOverride<string[] | undefined>(
      CLAVE_PERMISOS_REQUERIDOS,
      [context.getHandler(), context.getClass()],
    );
    if (!requeridos || requeridos.length === 0) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<{ user?: CargaUtilJwt }>();
    const idUsuario = request.user?.sub;
    if (!idUsuario) {
      throw new UnauthorizedException('Usuario no autenticado');
    }

    const autorizado = await this.permisosService.tienePermisos(
      idUsuario,
      requeridos,
    );
    if (!autorizado) {
      throw new ForbiddenException('No tienes permiso para esta acción');
    }
    return true;
  }
}
