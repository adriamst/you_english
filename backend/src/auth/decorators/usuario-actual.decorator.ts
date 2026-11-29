import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { CargaUtilJwt } from '../interfaces/carga-util-jwt.interface';

export const UsuarioActual = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CargaUtilJwt => {
    const request = ctx.switchToHttp().getRequest<{ user: CargaUtilJwt }>();
    return request.user;
  },
);
