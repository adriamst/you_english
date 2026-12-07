import { Module } from '@nestjs/common';
import { MazosModule } from '../mazos/mazos.module';
import { ImagenesTarjetasDao } from './dao/imagenes-tarjetas.dao';
import { IMAGENES_TARJETAS_DAO } from './dao/imagenes-tarjetas.dao.interface';
import { TarjetasDao } from './dao/tarjetas.dao';
import { TARJETAS_DAO } from './dao/tarjetas.dao.interface';
import { ProcesadorImagenTarjeta } from './imagenes/procesador-imagen-tarjeta';
import { TarjetasController } from './tarjetas.controller';
import { TarjetasService } from './tarjetas.service';

@Module({
  imports: [MazosModule],
  controllers: [TarjetasController],
  providers: [
    TarjetasService,
    ProcesadorImagenTarjeta,
    {
      provide: TARJETAS_DAO,
      useClass: TarjetasDao,
    },
    {
      provide: IMAGENES_TARJETAS_DAO,
      useClass: ImagenesTarjetasDao,
    },
  ],
  exports: [TarjetasService],
})
export class TarjetasModule {}
