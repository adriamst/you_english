import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AutenticacionModule } from './auth/autenticacion.module';
import configuration from './config/configuration';
import { validarEntorno } from './config/env.validation';
import { EjemplosModule } from './modules/ejemplos/ejemplos.module';
import { HealthModule } from './modules/health/health.module';
import { MazosModule } from './modules/mazos/mazos.module';
import { PermisosModule } from './modules/permisos/permisos.module';
import { TarjetasModule } from './modules/tarjetas/tarjetas.module';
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
    EjemplosModule,
    HealthModule,
    MazosModule,
    PermisosModule,
    TarjetasModule,
    UsuariosModule,
  ],
})
export class ModuloAplicacion {}
