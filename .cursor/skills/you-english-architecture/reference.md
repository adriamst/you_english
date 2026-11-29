# Referencia de carpetas — you_english

## Backend (`backend/src`)

```
backend/src/
├── main.ts
├── vercel.ts
├── app.module.ts
├── config/
│   ├── configuration.ts
│   └── env.validation.ts
├── common/
│   ├── filters/
│   ├── interceptors/
│   ├── pipes/
│   └── constants/
├── auth/
│   ├── auth.module.ts
│   ├── guards/supabase-auth.guard.ts
│   ├── decorators/current-user.decorator.ts
│   └── interfaces/jwt-payload.interface.ts
└── modules/
    ├── health/                  # health check (NO "salud")
    │   ├── health.module.ts
    │   ├── health.controller.ts
    │   └── health.service.ts
    └── usuarios/
        ├── usuarios.module.ts
        ├── usuarios.controller.ts
        ├── usuarios.service.ts
        ├── dao/
        │   ├── usuarios.dao.interface.ts    # IUsuariosDao
        │   └── usuarios.dao.ts
        ├── dto/
        │   └── yo-respuesta.dto.ts
        ├── models/
        │   └── usuario.model.ts
        └── mappers/
            └── usuario.mapper.ts
```

### Inyección Dao (DIP)

```typescript
// usuarios.dao.interface.ts
export const USUARIOS_DAO = Symbol('USUARIOS_DAO');
export interface IUsuariosDao {
  buscarPorId(id: string): Promise<UsuarioModelo | null>;
}

// usuarios.module.ts
{ provide: USUARIOS_DAO, useClass: UsuariosDao }

// usuarios.service.ts
constructor(@Inject(USUARIOS_DAO) private readonly usuariosDao: IUsuariosDao) {}
```

### Persistencia de quién es el usuario

- Supabase Auth → `auth.users` (credenciales / sesión)
- App → tabla `public.perfiles` (id = auth.users.id, email, creado_en)
- Trigger `on_auth_user_created` crea el perfil al registrarse
- RLS: cada usuario solo lee/actualiza su fila

### Ejemplo: `GET /users/me` (ruta HTTP estable; código interno en español)

| Pieza | Archivo |
|-------|---------|
| Guard | `auth/guards/autenticacion-supabase.guard.ts` |
| Controller | `usuarios.controller.ts` → `obtenerYo()` |
| Service | `usuarios.service.ts` → `obtenerYo(idUsuario)` |
| Dao | `usuarios.dao.ts` → `buscarPorId` (lee `perfiles`) |
| DTO | `yo-respuesta.dto.ts` |
| Model | `usuario.model.ts` |
| Mapper | `usuario.mapper.ts` → `aYoDto` |

---

## Frontend (`frontend/src`)

```
frontend/src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (protected)/
│   │   ├── layout.tsx
│   │   └── dashboard/page.tsx
│   ├── layout.tsx
│   └── page.tsx
├── middleware.ts
├── features/
│   └── auth/
│       ├── components/          # formulario-login.tsx, etc.
│       ├── hooks/
│       ├── actions/             # iniciar-sesion.ts, registrar.ts
│       ├── schemas/
│       └── types/
├── components/ui/
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   └── api/
│       ├── cliente-http.ts
│       └── usuarios.api.ts      # obtenerYo()
├── config/
│   └── env.ts
└── types/
```

### Ejemplo: login + mostrar perfil

| Pieza | Dónde |
|-------|--------|
| Rutas | `app/(auth)/login`, `app/(protected)/dashboard` |
| Form | `features/auth/components/formulario-login.tsx` |
| Schema | `features/auth/schemas/inicio-sesion.schema.ts` |
| Action | `features/auth/actions/iniciar-sesion.ts` |
| Sesión | `lib/supabase/*` + `middleware.ts` |
| Perfil Nest | `lib/api/usuarios.api.ts` → `obtenerYo()` |

---

## Nueva feature de dominio (plantilla)

Dominio ejemplo: `lessons`

**BE:** `modules/lessons/` con controller, service, dao (+ interface), dto, models, mappers; Guard si requiere auth.

**FE:** `features/lessons/` + rutas en `app/(protected)/lessons/` + `lib/api/lessons.api.ts`.

No mezclar lessons dentro de `users` ni en `components/ui`.
