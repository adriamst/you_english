-- CI: simula una base que YA tenía tarjetas con las columnas antiguas (frente/reverso)
-- justo antes de aplicar 20261206020000_tarjetas_con_foto.sql.
-- Debe ejecutarse con las migraciones anteriores a la de fotos ya aplicadas.

insert into auth.users (id, email)
values ('00000000-0000-4000-8000-0000000000c1', 'previo@ci.test');

insert into public.mazos (id, id_perfil, nombre)
values ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-0000000000c1', 'Mazo previo');

insert into public.tarjetas (id, id_mazo, frente, reverso)
values ('00000000-0000-4000-8000-0000000000c3', '00000000-0000-4000-8000-0000000000c2',
        'bed', 'cama');
