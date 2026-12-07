type Props = {
  permisos: string[];
};

export function TarjetaMisPermisos({ permisos }: Props) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5">
      <h2 className="text-lg font-medium text-stone-900">Mis permisos</h2>
      {permisos.length === 0 ? (
        <p className="mt-3 text-sm text-stone-600">
          Aún no tienes permisos asignados. Pídele a un administrador que te
          los asigne.
        </p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {permisos.map((permiso) => (
            <li
              key={permiso}
              className="rounded-full bg-teal-50 px-3 py-1 text-sm text-teal-800"
            >
              {permiso}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
