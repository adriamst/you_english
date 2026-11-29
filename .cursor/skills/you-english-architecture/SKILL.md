---
name: you-english-architecture
description: >-
  Enforce you_english monorepo layered architecture (Nest Dao/Controller/Service
  + Next features/lib) and SOLID when adding features, endpoints, pages, modules,
  or auth. Use before implementing any new function in backend/ or frontend/.
---

# you_english — arquitectura por función

## Obligatorio antes de implementar

1. Leer esta skill.
2. **Explicar al usuario** cómo se distribuirá la función (capas FE + BE afectadas).
3. Esperar OK si el usuario pidió revisar arquitectura; si ya autorizó implementar, proceder respetando el mapa.

Pedir "implementar" / "añadir X" **no** autoriza saltarse capas ni SOLID.

## Stack fijo

| Pieza | Tech |
|-------|------|
| Frontend | Next.js (App Router) + Tailwind → `frontend/` (raíz) |
| Backend | Nest.js → `backend/` (raíz) |
| Paquetes | npm (`package-lock.json`) en local, Docker y Vercel |
| Auth | Supabase (login en FE; JWT validado en BE con Guard) |
| Data access naming | **Dao** (nunca Repository) |
| Idioma del código | **Español** (regla `codigo-en-espanol`) — dominio, variables, mensajes, UI |
| Shared opcional | `packages/shared` |

**Clases siempre en español** (regla `codigo-en-espanol`): `UsuariosService`, `UsuariosController`, `UsuariosDao`, `UsuariosModule`, `AutenticacionSupabaseGuard`, `FormularioInicioSesion`, `ModuloAplicacion`. Carpetas de capa (`dao/`, `dto/`, `guards/`) y APIs de framework se mantienen.

## SOLID (ambos lados)

- **S** — una responsabilidad por archivo/capa
- **O** — extender con módulos/features nuevos, no inflar los existentes
- **L** — implementaciones sustituibles vía interfaces
- **I** — contratos chicos (`IUsersDao`, no god-interfaces)
- **D** — Service/feature depende de abstracciones (`I*.dao`, APIs), no de detalles HTTP/DB

---

## Backend — cómo distribuir

Flujo de request:

```
Guard → Controller → Service → Dao (interface → impl) → DB/Supabase
              ↓           ↓
            DTO        Model + Mapper
```

| Capa | Carpeta / archivo | Hace | No hace |
|------|-------------------|------|---------|
| Guard | `auth/guards/` | AuthN/AuthZ JWT | Lógica de negocio |
| Controller | `modules/<dom>/` | HTTP, status, DTO in/out | SQL ni reglas |
| Service | idem | Orquesta negocio | Hablar HTTP ni SQL crudo |
| Dao + interface | `modules/<dom>/dao/` | Persistencia | Reglas de negocio |
| DTO | `modules/<dom>/dto/` | Validación I/O | Persistencia |
| Model | `modules/<dom>/models/` | Forma de dominio/dato | HTTP |
| Mapper | `modules/<dom>/mappers/` | Model ↔ DTO | Orquestación |
| Config | `config/` | Env tipada | Dominio |
| Common | `common/` | Filters, pipes, interceptors | Dominio |

### Checklist BE al añadir una función

- [ ] ¿Endpoint nuevo? → Controller method + DTO request/response
- [ ] ¿Lógica? → Service (inyecta `IXxxDao`, no la clase concreta)
- [ ] ¿Lee/escribe datos? → método en Dao + firma en interface
- [ ] ¿Auth? → Guard en el controller/ruta
- [ ] ¿Respuesta tipada? → Mapper Model → DTO
- [ ] ¿Env nueva? → `config/` + validación
- [ ] Cross-cutting → `common/`, no dentro del módulo de dominio

Árbol de referencia: [reference.md](reference.md)

---

## Frontend — cómo distribuir

Flujo típico:

```
page (app/) → feature (components/actions/hooks/schemas)
           → lib/api o lib/supabase → Nest / Auth
middleware actúa como Guard de rutas
```

| Capa | Carpeta | Hace | No hace |
|------|---------|------|---------|
| Route/Page | `app/.../page.tsx` | Componer pantalla | Fetch crudo ni SQL mental |
| Feature UI | `features/<dom>/components/` | UI del dominio | Llamar Nest directo |
| Actions / hooks | `features/<dom>/actions/`, `hooks/` | Orquestar auth/flujo | Detalles de `fetch` |
| Schemas | `features/<dom>/schemas/` | Zod (DTO de entrada) | Persistencia |
| API client | `lib/api/<dom>.api.ts` | Hablar con Nest | UI |
| Supabase | `lib/supabase/` | Sesión/cookies | UI de feature |
| Middleware | `middleware.ts` | Proteger rutas | Negocio |
| Config | `config/env.ts` | Env pública tipada | UI |
| UI genérica | `components/ui/` | Primitivos | Dominio |

### Checklist FE al añadir una función

- [ ] ¿Pantalla/ruta? → `app/` (grupo `(auth)` o `(protected)`)
- [ ] ¿UI de dominio? → `features/<dom>/components/`
- [ ] ¿Validación form? → `features/<dom>/schemas/` (zod)
- [ ] ¿Auth Supabase? → `features/auth/actions` + `lib/supabase`
- [ ] ¿Datos de Nest? → `lib/api/<dom>.api.ts` (no `fetch` en el page)
- [ ] ¿Ruta privada? → middleware / layout protected
- [ ] ¿Env? → `config/env.ts`

---

## Plantilla al anunciar distribución

Usar este formato antes de codear:

```markdown
## Distribución: <nombre función>

**Backend**
- Guard: …
- Controller: …
- Service: …
- Dao (+ interface): …
- DTO / Model / Mapper: …
- Config/Common: … (si aplica)

**Frontend**
- Ruta `app/…`: …
- Feature: …
- Schema/actions/hooks: …
- `lib/api` o `lib/supabase`: …
- Middleware: … (si aplica)

**Fuera de alcance:** …
```

---

## Anti-patrones (prohibido)

- Lógica de negocio en Controller o en `page.tsx`
- SQL / cliente Supabase admin dentro de Service sin Dao
- `fetch` a Nest desde un Server Component/page sin pasar por `lib/api`
- God `utils.ts` / god service
- Nombrar **Repository** en vez de **Dao**
- Meter dominio en `common/` o `components/ui/`
- Saltar interface del Dao “porque es pequeño”

## Extra

Detalle de carpetas y ejemplo `users` / `getMe`: [reference.md](reference.md)
