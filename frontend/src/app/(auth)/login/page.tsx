import { FormularioInicioSesion } from '@/features/auth/components/formulario-inicio-sesion';

export default function PaginaLogin() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-6 py-16">
      <div>
        <p className="text-sm font-medium text-teal-800">you_english</p>
        <h1 className="mt-2 text-3xl font-semibold text-stone-900">Iniciar sesión</h1>
        <p className="mt-2 text-stone-600">Entra con tu email y contraseña.</p>
      </div>
      <FormularioInicioSesion />
    </main>
  );
}
