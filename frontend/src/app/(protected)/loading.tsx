export default function CargandoProtegido() {
  return (
    <main
      className="mx-auto w-full max-w-5xl px-6 py-10"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="h-8 w-56 animate-pulse rounded-md bg-stone-200" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="h-36 animate-pulse rounded-2xl bg-stone-200" />
        <div className="h-36 animate-pulse rounded-2xl bg-stone-200" />
      </div>
      <span className="sr-only">Cargando…</span>
    </main>
  );
}
