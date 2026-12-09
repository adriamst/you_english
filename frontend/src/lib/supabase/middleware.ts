import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { entorno } from '@/config/env';

const PREFIJOS_AUTENTICACION = ['/login', '/register'];
const PREFIJOS_PROTEGIDOS = [
  '/dashboard',
  '/tarjetas',
  '/canciones',
  '/configuraciones',
];

function empiezaPor(ruta: string, prefijos: string[]): boolean {
  return prefijos.some(
    (prefijo) => ruta === prefijo || ruta.startsWith(`${prefijo}/`),
  );
}

export async function actualizarSesion(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(entorno.supabaseUrl, entorno.supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const ruta = request.nextUrl.pathname;
  const esRutaAutenticacion = empiezaPor(ruta, PREFIJOS_AUTENTICACION);
  const esRutaProtegida = empiezaPor(ruta, PREFIJOS_PROTEGIDOS);

  if (!user && esRutaProtegida) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (user && esRutaAutenticacion) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  // La landing ("/") es pública: se muestra con o sin sesión.
  return supabaseResponse;
}
