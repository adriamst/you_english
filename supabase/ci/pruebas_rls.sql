-- CI: pruebas de comportamiento de RLS y del trigger de perfiles.
-- Todo ocurre dentro de una transacción que termina en ROLLBACK (no deja datos).
-- Si una aserción falla, psql (ON_ERROR_STOP) termina con error y el CI falla.

begin;

-- Dos usuarios; el trigger on_auth_user_created debe crearles el perfil.
insert into auth.users (id, email) values
  ('00000000-0000-4000-8000-0000000000a1', 'a@ci.test'),
  ('00000000-0000-4000-8000-0000000000b1', 'b@ci.test');

do $$
begin
  assert (select count(*) from public.perfiles
          where id in ('00000000-0000-4000-8000-0000000000a1',
                       '00000000-0000-4000-8000-0000000000b1')) = 2,
    'El trigger no creó los perfiles al registrar usuarios';
end $$;

-- Datos del usuario A (se insertan como superusuario, sin RLS).
insert into public.mazos (id, id_perfil, nombre)
values ('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-0000000000a1', 'Hogar');
insert into public.tarjetas (id_mazo, nombre, significado, imagen_ruta)
values ('00000000-0000-4000-8000-0000000000a2', 'bed', 'cama', '/ejemplos/hogar/cama.svg');
insert into public.perfil_permisos (id_perfil, codigo_permiso)
values ('00000000-0000-4000-8000-0000000000a1', 'configuraciones.ver');

-- ---- Como el usuario B (autenticado) -----------------------------------------
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000b1', true);

do $$
begin
  assert (select count(*) from public.mazos) = 0, 'B no debe ver los mazos de A';
  assert (select count(*) from public.tarjetas) = 0, 'B no debe ver las tarjetas de A';
  assert (select count(*) from public.perfil_permisos) = 0, 'B no debe ver los permisos de A';
  assert (select count(*) from public.perfiles) = 1, 'B solo debe ver su propio perfil';
  assert (select count(*) from public.permisos) >= 2, 'El catálogo de permisos debe ser legible';

  -- B no puede crear un mazo a nombre de A.
  begin
    insert into public.mazos (id_perfil, nombre)
    values ('00000000-0000-4000-8000-0000000000a1', 'Intruso');
    assert false, 'B pudo crear un mazo a nombre de A';
  exception when insufficient_privilege then
    null; -- esperado: viola la política RLS
  end;

  -- B no puede meter tarjetas en el mazo de A.
  begin
    insert into public.tarjetas (id_mazo, nombre)
    values ('00000000-0000-4000-8000-0000000000a2', 'intruso');
    assert false, 'B pudo crear una tarjeta en el mazo de A';
  exception when insufficient_privilege then
    null;
  end;

  -- B no puede darse permisos a sí mismo (solo el backend escribe).
  begin
    insert into public.perfil_permisos (id_perfil, codigo_permiso)
    values ('00000000-0000-4000-8000-0000000000b1', 'permisos.gestionar');
    assert false, 'B pudo asignarse permisos';
  exception when insufficient_privilege then
    null;
  end;
end $$;

reset role;

-- ---- Como el usuario A (autenticado) -----------------------------------------
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a1', true);

do $$
begin
  assert (select count(*) from public.mazos) = 1, 'A debe ver su mazo';
  assert (select count(*) from public.tarjetas) = 1, 'A debe ver su tarjeta';
  assert (select count(*) from public.perfil_permisos) = 1, 'A debe ver su permiso';

  -- A no puede reasignar su mazo a B (WITH CHECK).
  begin
    update public.mazos set id_perfil = '00000000-0000-4000-8000-0000000000b1';
    assert false, 'A pudo reasignar su mazo a B';
  exception when insufficient_privilege then
    null;
  end;
end $$;

reset role;

-- ---- Como anónimo --------------------------------------------------------------
set local role anon;

do $$
begin
  assert (select count(*) from public.mazos) = 0, 'anon no debe ver mazos';
  assert (select count(*) from public.tarjetas) = 0, 'anon no debe ver tarjetas';
  assert (select count(*) from public.perfiles) = 0, 'anon no debe ver perfiles';

  -- La función SECURITY DEFINER no debe poder invocarse desde la API.
  begin
    perform public.crear_perfil_al_registrarse();
    assert false, 'anon pudo ejecutar crear_perfil_al_registrarse';
  exception when insufficient_privilege then
    null;
  end;
end $$;

reset role;

rollback;
