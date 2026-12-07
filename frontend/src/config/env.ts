function requerido(nombre: string, valor: string | undefined): string {
  if (!valor) {
    throw new Error(`Falta la variable de entorno: ${nombre}`);
  }
  return valor;
}

export const entorno = {
  supabaseUrl: requerido(
    'NEXT_PUBLIC_SUPABASE_URL',
    process.env.NEXT_PUBLIC_SUPABASE_URL,
  ),
  supabaseAnonKey: requerido(
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  ),
  // Se quitan las barras finales para evitar rutas como `https://api//mazos`.
  apiUrl: requerido(
    'NEXT_PUBLIC_API_URL',
    process.env.NEXT_PUBLIC_API_URL,
  ).replace(/\/+$/, ''),
};
