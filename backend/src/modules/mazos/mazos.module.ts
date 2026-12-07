import { Module } from '@nestjs/common';
import { MazosDao } from './dao/mazos.dao';
import { MAZOS_DAO } from './dao/mazos.dao.interface';
import { MazosController } from './mazos.controller';
import { MazosService } from './mazos.service';

@Module({
  controllers: [MazosController],
  providers: [
    MazosService,
    {
      provide: MAZOS_DAO,
      useClass: MazosDao,
    },
  ],
  exports: [MazosService],
})
export class MazosModule {}
