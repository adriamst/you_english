const PASOS = [
  {
    numero: '1',
    titulo: 'Crea tu cuenta',
    descripcion: 'Regístrate con tu correo. Tu progreso queda guardado.',
  },
  {
    numero: '2',
    titulo: 'Elige una actividad',
    descripcion:
      'Desde tu panel entras a las tarjetas, a las canciones o a lo que se vaya sumando.',
  },
  {
    numero: '3',
    titulo: 'Practica un poco cada día',
    descripcion:
      'Con sesiones cortas y constantes se aprende más que con maratones.',
  },
];

export function SeccionComoFunciona() {
  return (
    <section
      aria-labelledby="titulo-como-funciona"
      className="mx-auto w-full max-w-5xl px-6 py-16"
    >
      <h2
        id="titulo-como-funciona"
        className="text-3xl font-semibold tracking-tight text-stone-900"
      >
        Cómo funciona
      </h2>
      <ol className="mt-10 grid gap-8 sm:grid-cols-3">
        {PASOS.map((paso) => (
          <li key={paso.numero}>
            <span className="flex size-10 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
              {paso.numero}
            </span>
            <h3 className="mt-4 text-lg font-semibold text-stone-900">
              {paso.titulo}
            </h3>
            <p className="mt-2 text-sm leading-6 text-stone-600">
              {paso.descripcion}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
