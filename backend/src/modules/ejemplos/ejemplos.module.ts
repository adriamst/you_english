import { Module } from '@nestjs/common';
import { MazosModule } from '../mazos/mazos.module';
import { TarjetasModule } from '../tarjetas/tarjetas.module';
import { EjemplosController } from './ejemplos.controller';
import { EjemplosService } from './ejemplos.service';

@Module({
  imports: [MazosModule, TarjetasModule],
  controllers: [EjemplosController],
  providers: [EjemplosService],
})
export class EjemplosModule {}
