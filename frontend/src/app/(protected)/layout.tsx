import { PERMISO_VER_CONFIGURACIONES } from '@you-english/shared';
import { redirect } from 'next/navigation';
import { CabeceraPrivada } from '@/components/layout/cabecera-privada';
import type { EnlaceNavegacion } from '@/components/layout/navegacion-privada';
import { obtenerMisPermisos } from '@/lib/api/permisos.api';
import { obtenerSesion } from '@/lib/supabase/sesion';

async function puedeVerConfiguraciones(tokenAcceso: string): Promise<boolean> {
  try {
    const { permisos } = await obtenerMisPermisos(tokenAcceso);
    return permisos.includes(PERMISO_VER_CONFIGURACIONES);
  } catch {
    // Si la API falla no se rompe la navegación: solo se oculta el enlace.
    return false;
  }
}

export default async function LayoutProtegido({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect('/login');
  }

  const enlaces: EnlaceNavegacion[] = [
    { href: '/dashboard', etiqueta: 'Actividades' },
    { href: '/tarjetas', etiqueta: 'Tarjetas' },
    { href: '/canciones', etiqueta: 'Canciones' },
  ];
  if (await puedeVerConfiguraciones(sesion.tokenAcceso)) {
    enlaces.push({ href: '/configuraciones', etiqueta: 'Configuraciones' });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <CabeceraPrivada enlaces={enlaces} email={sesion.email} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
