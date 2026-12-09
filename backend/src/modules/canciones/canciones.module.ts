import { Module } from '@nestjs/common';
import { CancionesController } from './canciones.controller';
import { CancionesService } from './canciones.service';
import { ClienteLrclib } from './clientes/cliente-lrclib';
import { ClienteYoutube } from './clientes/cliente-youtube';
import { CancionesDao } from './dao/canciones.dao';
import { CANCIONES_DAO } from './dao/canciones.dao.interface';

@Module({
  controllers: [CancionesController],
  providers: [
    CancionesService,
    ClienteLrclib,
    ClienteYoutube,
    {
      provide: CANCIONES_DAO,
      useClass: CancionesDao,
    },
  ],
  exports: [CancionesService],
})
export class CancionesModule {}
