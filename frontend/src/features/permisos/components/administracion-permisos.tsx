import type { RespuestaAdministracionPermisos } from '@you-english/shared';
import { FormularioPermisosUsuario } from './formulario-permisos-usuario';

type Props = {
  administracion: RespuestaAdministracionPermisos;
  idUsuarioActual: string;
};

export function AdministracionPermisos({
  administracion,
  idUsuarioActual,
}: Props) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-medium text-stone-900">
          Administrar permisos
        </h2>
        <p className="mt-1 text-sm text-stone-600">
          Marca o desmarca permisos y guarda por cada usuario.
        </p>
      </div>

      {administracion.usuarios.length === 0 ? (
        <p className="text-sm text-stone-600">No hay usuarios registrados.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {administracion.usuarios.map((usuario) => (
            <FormularioPermisosUsuario
              key={`${usuario.id}:${usuario.permisos.join(',')}`}
              usuario={usuario}
              catalogo={administracion.catalogo}
              esUsuarioActual={usuario.id === idUsuarioActual}
            />
          ))}
        </div>
      )}
    </section>
  );
}
