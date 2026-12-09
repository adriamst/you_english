import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import * as jose from 'jose';
import { CargaUtilJwt } from '../interfaces/carga-util-jwt.interface';

/**
 * Valida el access token de Supabase Auth.
 * - Tokens nuevos (ES256/RS256…): JWKS del proyecto.
 * - Tokens legacy (HS256): SUPABASE_JWT_SECRET.
 */
@Injectable()
export class AutenticacionSupabaseGuard implements CanActivate {
  private readonly jwks: jose.JWTVerifyGetKey | null;

  constructor(private readonly configService: ConfigService) {
    const url = this.configService.get<string>('supabase.url')?.replace(/\/$/, '');
    this.jwks = url
      ? jose.createRemoteJWKSet(
          new URL(`${url}/auth/v1/.well-known/jwks.json`),
        )
      : null;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: CargaUtilJwt }>();
    const token = this.extraerBearer(request);
    if (!token) {
      throw new UnauthorizedException('Falta el token Bearer');
    }

    try {
      const payload = await this.verificarToken(token);
      const sub = payload.sub;
      if (!sub) {
        throw new UnauthorizedException('Sujeto del token inválido');
      }

      request.user = {
        sub,
        email: typeof payload.email === 'string' ? payload.email : undefined,
        role: typeof payload.role === 'string' ? payload.role : undefined,
        aud: typeof payload.aud === 'string' ? payload.aud : undefined,
      };
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }

  private async verificarToken(token: string): Promise<jose.JWTPayload> {
    const cabecera = jose.decodeProtectedHeader(token);
    const url = this.configService
      .get<string>('supabase.url')
      ?.replace(/\/$/, '');
    const emisor = url ? `${url}/auth/v1` : undefined;

    if (cabecera.alg === 'HS256') {
      const jwtSecret = this.configService.get<string>('supabase.jwtSecret');
      if (!jwtSecret) {
        throw new UnauthorizedException('JWT secret no configurado');
      }
      const { payload } = await jose.jwtVerify(
        token,
        new TextEncoder().encode(jwtSecret),
        { algorithms: ['HS256'] },
      );
      return payload;
    }

    if (!this.jwks) {
      throw new UnauthorizedException('JWKS de Supabase no configurado');
    }

    const { payload } = await jose.jwtVerify(token, this.jwks, {
      issuer: emisor,
      audience: 'authenticated',
    });
    return payload;
  }

  private extraerBearer(request: Request): string | null {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return null;
    }
    return header.slice(7).trim() || null;
  }
}
