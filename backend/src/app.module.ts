import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AutenticacionModule } from './auth/autenticacion.module';
import configuration from './config/configuration';
import { validarEntorno } from './config/env.validation';
import { HealthModule } from './modules/health/health.module';
import { UsuariosModule } from './modules/usuarios/usuarios.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../.env'],
      load: [configuration],
      validate: validarEntorno,
    }),
    AutenticacionModule,
    HealthModule,
    UsuariosModule,
  ],
})
export class ModuloAplicacion {}
