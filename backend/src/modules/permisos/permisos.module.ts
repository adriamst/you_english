import { Module } from '@nestjs/common';
import { PermisosDao } from './dao/permisos.dao';
import { PERMISOS_DAO } from './dao/permisos.dao.interface';
import { PermisosGuard } from './guards/permisos.guard';
import { PermisosController } from './permisos.controller';
import { PermisosService } from './permisos.service';

@Module({
  controllers: [PermisosController],
  providers: [
    PermisosService,
    PermisosGuard,
    {
      provide: PERMISOS_DAO,
      useClass: PermisosDao,
    },
  ],
  exports: [PermisosService, PermisosGuard],
})
export class PermisosModule {}
