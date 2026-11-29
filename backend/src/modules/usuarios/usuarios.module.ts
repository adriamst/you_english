import { Module } from '@nestjs/common';
import { USUARIOS_DAO } from './dao/usuarios.dao.interface';
import { UsuariosDao } from './dao/usuarios.dao';
import { UsuariosController } from './usuarios.controller';
import { UsuariosService } from './usuarios.service';

@Module({
  controllers: [UsuariosController],
  providers: [
    UsuariosService,
    {
      provide: USUARIOS_DAO,
      useClass: UsuariosDao,
    },
  ],
  exports: [UsuariosService],
})
export class UsuariosModule {}
