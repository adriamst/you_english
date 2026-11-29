import Link from 'next/link';

export default function PaginaInicio() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center gap-6 px-6 py-16">
      <p className="text-sm font-medium tracking-wide text-teal-800">you_english</p>
      <h1 className="text-4xl font-semibold tracking-tight text-stone-900">
        Practica tu inglés con calma
      </h1>
      <p className="max-w-xl text-lg text-stone-600">
        Empieza creando una cuenta o inicia sesión para entrar a tu panel.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/login"
          className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          Iniciar sesión
        </Link>
        <Link
          href="/register"
          className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100"
        >
          Registrarse
        </Link>
      </div>
    </main>
  );
}
