import { createBrowserClient } from '@supabase/ssr';
import { entorno } from '@/config/env';

export function createClient() {
  return createBrowserClient(entorno.supabaseUrl, entorno.supabaseAnonKey);
}
