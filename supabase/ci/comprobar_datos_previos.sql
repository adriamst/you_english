-- CI: tras aplicar la migración de fotos, los datos previos deben conservarse
-- (frente -> nombre, reverso -> significado). Después limpia lo que creó.

do $$
begin
  assert exists (
    select 1 from public.tarjetas
    where id = '00000000-0000-4000-8000-0000000000c3'
      and nombre = 'bed'
      and significado = 'cama'
      and imagen_ruta is null
  ), 'La migración de fotos no conservó los datos previos de las tarjetas';
end $$;

-- on delete cascade limpia perfil, mazo y tarjeta.
delete from auth.users where id = '00000000-0000-4000-8000-0000000000c1';
