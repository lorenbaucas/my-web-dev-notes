[← Inicio](../README.md) · **Paso 3 de 6: API con PostgreSQL**

# Prisma 8 + Express

API propia, en un **proyecto aparte** de tu web, para cuando [D1](../cloudflare/datos.md) no basta.

> Prisma 8 es muy reciente y **no es compatible con el 7**. En un proyecto antiguo fija `prisma@7` o sigue la [guía de migración](https://www.prisma.io/docs/guides/upgrade-prisma-orm).

## 3.1 Crear el proyecto

Necesitas Node 26, pnpm y PostgreSQL (o Docker).

```bash
mkdir mi-api
cd mi-api
git init
pnpm init
```

## 3.2 Copiar `pnpm-workspace.yaml`

| Copiar | A tu proyecto |
|---|---|
| [`prisma/archivos/pnpm-workspace.yaml`](archivos/pnpm-workspace.yaml) | `pnpm-workspace.yaml` |

## 3.3 Instalar paquetes e iniciar Prisma

```bash
pnpm add express cors
pnpm dlx prisma@latest orm init --yes --target postgres --authoring psl
pnpm add -D typescript@~6.0.3 @types/express @types/cors eslint @eslint/js typescript-eslint prettier
```

`orm init` crea `prisma.config.ts`, `src/prisma/`, `.env.example` e instala Prisma.

## 3.4 Editar `package.json`

Borra `main` y deja estos `scripts`:

<!-- package.json -->
```json
{
  "scripts": {
    "dev": "node --watch src/index.ts",
    "start": "node src/index.ts",
    "build": "tsc",
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "contract:emit": "prisma contract emit",
    "db:init": "prisma db init",
    "db:update": "prisma db update",
    "db:plan": "prisma migration plan",
    "db:migrate": "prisma db migrate",
    "db:seed": "node src/seed.ts"
  }
}
```

Las llaves exteriores son las del archivo: no las dupliques.

## 3.5 Copiar los archivos

Copia **todo el contenido** de [`prisma/archivos/`](archivos) en la raíz de `mi-api` (reemplaza lo que exista):

| Archivo | Qué es |
|---|---|
| `.node-version` | Versión de Node |
| `.prettierignore` | Excluye lo generado |
| `eslint.config.mjs`, `tsconfig.json` | Lint y tipos |
| `src/prisma/contract.prisma` | Modelos de ejemplo |
| `src/index.ts` | API base: login, me, logout |
| `src/password.ts` | Hash de contraseñas |
| `src/seed.ts` | Usuario de prueba |
| `docker-compose.yml` | PostgreSQL en tu ordenador |
| `Dockerfile`, `.dockerignore` | Para el servidor |

## 3.6 Variables de entorno

Copia `.env.example` como `.env` y déjalo así, con tu conexión:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mydb"
PORT=3001
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:4321
SEED_PASSWORD=cambia-esta-clave
```

## 3.7 Crear las tablas y arrancar

Necesitas Docker, o un PostgreSQL ya instalado.

```bash
docker compose up -d postgres
pnpm run contract:emit
pnpm run db:init
pnpm run db:seed
pnpm run format
pnpm dev                        # http://localhost:3001
```

Node ejecuta TypeScript directamente: no hay compilación. Por eso los imports locales llevan `.ts`.

## 3.8 Conectar tu web

En el proyecto de la web:

| | Vite | Astro |
|---|---|---|
| Archivo | `vite.config.ts` | `astro.config.mjs` |
| En local | Cambia el proxy a `http://localhost:3001` | Añade `server: { proxy: { "/api": "http://localhost:3001" } }` dentro de `vite` |
| Variable en producción | `VITE_API_URL` | `PUBLIC_API_URL` |
| Permitir la API | `connect-src 'self' https://api.midominio.com;` en `public/_headers` | `"connect-src 'self' https://api.midominio.com"` en `security.csp.directives` |

Las llamadas, igual en local y en producción:

```ts
const API = import.meta.env.VITE_API_URL ?? ""; // en Astro: PUBLIC_API_URL
const response = await fetch(`${API}/api/me/`, { credentials: "include" });
```

La barra final de `/api/me/` es obligatoria en `pnpm dev` de Astro; Express la admite igual.

La web y la API deben colgar del mismo dominio (`app.midominio.com` y `api.midominio.com`), o la cookie de sesión no se enviará.

## 3.9 Preparar producción

Antes del primer despliegue, crea la migración inicial y súbela con el código:

```bash
pnpm run db:plan --name init
```

## Siguiente paso

1. [Paso 4: GitHub](../github/README.md), con un repo para la API y otro para la web.
2. [Paso 5: Servidor](../servidor/README.md) para la API y [Cloudflare](../cloudflare/README.md) para la web.

---

# Para entender el proyecto

```text
src/
├── prisma/
│   ├── contract.prisma   # Tus modelos (antes schema.prisma)
│   ├── contract.json     # Generado. Se sube a Git
│   ├── contract.d.ts     # Generado. Se sube a Git
│   └── db.ts             # Cliente
├── index.ts
├── password.ts
└── seed.ts
prisma.config.ts
```

## Cambiar la base de datos

1. Edita `contract.prisma` (la primera línea, `// use prisma-8`, es obligatoria).
2. `pnpm run contract:emit`
3. En desarrollo, `pnpm run db:update` aplica el cambio sin crear migración.
4. Cuando ya hay datos que conservar: `pnpm run db:plan --name anadir_telefono` y `pnpm run db:migrate`.

Las carpetas `migrations/` se suben a Git. En producción solo `db:migrate`.

| Prisma 7 | Prisma 8 |
|---|---|
| `schema.prisma` | `contract.prisma` |
| `prisma generate` | `prisma contract emit` |
| `prisma db push` | `prisma db update` |
| `prisma migrate dev` | `contract emit` → `migration plan` → `db migrate` |
| `prisma migrate deploy` | `prisma db migrate` |
| `prisma db seed` | `node src/seed.ts` |
| `@prisma/client` | `@prisma/orm-postgres` |

Para ver y editar datos en el navegador: `pnpm prisma studio`.

## Consultas

```ts
const users = db.orm.public.User;

await users.all();                                   // findMany
await users.first({ email });                        // findFirst (null si no existe)
await users.where((u) => u.id.eq(1)).include("sessions").first();
await users.orderBy((u) => u.createdAt.desc()).limit(10).all();
await users.create({ email, password });             // sin `data`
await users.where({ id }).updateFirst({ email });    // null si no existe
await users.where({ id }).deleteFirst();
await db.transaction(async (tx) => { /* tx.orm.public… */ });
```

`updateFirst` y `deleteFirst` **no lanzan error** si no encuentran nada: comprueba el `null` y responde 404.

## Seguridad de la plantilla

- Contraseñas con `scrypt` de Node: nunca en texto plano.
- Sesión en cookie `httpOnly`; en la base solo se guarda el hash del token.
- En producción la cookie es `__Host-` y `Secure`, así que **necesita HTTPS**.
- `app.midominio.com` y `api.midominio.com` son el mismo *sitio*: basta `SameSite=Lax`, sin `None`. Sí hace falta [CORS](../referencia/http.md#cors).
- Las escrituras comprueban la cabecera `Origin`.
- Falta limitar intentos de login: hazlo con una regla de [rate limiting](../cloudflare/README.md#55-protección) delante.

## Errores típicos

| Problema | Solución |
|---|---|
| `DRIVER.CONNECTION_FAILED` | PostgreSQL apagado o `DATABASE_URL` mal |
| Tipos desactualizados | `pnpm run contract:emit` |
| La contraseña de `.env` cambió y ya no conecta | El volumen guarda la antigua. En local: `docker compose down -v` (borra los datos) |
| Puerto 5432 ocupado | Usa `"127.0.0.1:5433:5432"` y cambia la URL |
| Aviso *agent skills are out of date* | Inofensivo |
