import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { UsuarioModelo } from '../models/usuario.model';
import { IUsuariosDao } from './usuarios.dao.interface';

type FilaPerfil = {
  id: string;
  email: string | null;
  creado_en: string | null;
};

@Injectable()
export class UsuariosDao implements IUsuariosDao {
  private readonly cliente: SupabaseClient;

  constructor(private readonly configService: ConfigService) {
    const url = this.configService.getOrThrow<string>('supabase.url');
    const serviceRoleKey = this.configService.getOrThrow<string>(
      'supabase.serviceRoleKey',
    );
    this.cliente = createClient(url, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  async buscarPorId(id: string): Promise<UsuarioModelo | null> {
    const { data, error } = await this.cliente
      .from('perfiles')
      .select('id, email, creado_en')
      .eq('id', id)
      .maybeSingle<FilaPerfil>();

    if (error || !data) {
      return null;
    }

    return new UsuarioModelo(data.id, data.email, data.creado_en);
  }
}
