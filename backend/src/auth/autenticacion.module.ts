import { Global, Module } from '@nestjs/common';
import { AutenticacionSupabaseGuard } from './guards/autenticacion-supabase.guard';

@Global()
@Module({
  providers: [AutenticacionSupabaseGuard],
  exports: [AutenticacionSupabaseGuard],
})
export class AutenticacionModule {}
