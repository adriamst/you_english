import { Module } from '@nestjs/common';
import { CancionesController } from './canciones.controller';
import { CancionesService } from './canciones.service';
import { CancionesDao } from './dao/canciones.dao';
import { CANCIONES_DAO } from './dao/canciones.dao.interface';

@Module({
  controllers: [CancionesController],
  providers: [
    CancionesService,
    {
      provide: CANCIONES_DAO,
      useClass: CancionesDao,
    },
  ],
  exports: [CancionesService],
})
export class CancionesModule {}
