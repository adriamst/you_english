import { SetMetadata } from '@nestjs/common';

export const CLAVE_PERMISOS_REQUERIDOS = 'permisos_requeridos';

/** Exige que el usuario autenticado tenga TODOS los permisos indicados. */
export const RequierePermiso = (...permisos: string[]) =>
  SetMetadata(CLAVE_PERMISOS_REQUERIDOS, permisos);
