import { Module } from '@nestjs/common';
import { MazosModule } from '../mazos/mazos.module';
import { TarjetasDao } from './dao/tarjetas.dao';
import { TARJETAS_DAO } from './dao/tarjetas.dao.interface';
import { TarjetasController } from './tarjetas.controller';
import { TarjetasService } from './tarjetas.service';

@Module({
  imports: [MazosModule],
  controllers: [TarjetasController],
  providers: [
    TarjetasService,
    {
      provide: TARJETAS_DAO,
      useClass: TarjetasDao,
    },
  ],
})
export class TarjetasModule {}
