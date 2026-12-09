function parsearOrigenesCors(valor: string | undefined): string | string[] {
  const porDefecto = 'http://localhost:3000';
  const crudo = (valor ?? porDefecto).trim();
  if (!crudo) {
    return porDefecto;
  }
  if (crudo.includes(',')) {
    return crudo
      .split(',')
      .map((origen) => origen.trim())
      .filter(Boolean);
  }
  return crudo;
}

export default () => ({
  port: parseInt(process.env.PORT ?? '3001', 10),
  corsOrigin: parsearOrigenesCors(process.env.CORS_ORIGIN),
  supabase: {
    url: process.env.SUPABASE_URL ?? '',
    anonKey: process.env.SUPABASE_ANON_KEY ?? '',
    jwtSecret: process.env.SUPABASE_JWT_SECRET ?? '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  },
  youtube: {
    apiKey: process.env.YOUTUBE_API_KEY ?? '',
  },
});
