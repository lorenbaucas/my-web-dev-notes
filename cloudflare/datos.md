[← Inicio](../README.md) · **Paso 3 de 6: base de datos y archivos en Cloudflare**

# D1 y R2

Añade una API en `/api/` al mismo proyecto de [Astro](../astro/README.md) o [Vite](../vite/README.md): un solo despliegue, mismo dominio y sin CORS.

## 3.1 Crear la base de datos

Necesitas una cuenta de Cloudflare. Desde tu proyecto:

```bash
pnpm exec wrangler login
pnpm exec wrangler d1 create mi-db
```

Copia el `database_id` que devuelve. Si te ofrece añadirlo al archivo, responde que no.

## 3.2 Copiar los archivos

Copia el contenido de [`cloudflare/archivos/datos/`](archivos/datos) en la raíz de tu proyecto:

| Archivo | Qué es |
|---|---|
| `worker/index.ts` | La API (ejemplo: `GET /api/notas/`) |
| `worker/tsconfig.json` | Tipos del Worker |
| `migrations/0001_init.sql` | Tablas de ejemplo |

## 3.3 Añadir líneas a `wrangler.jsonc`

Encima de `assets`:

```jsonc
"main": "worker/index.ts",
"d1_databases": [
  { "binding": "DB", "database_name": "mi-db", "database_id": "PEGA-AQUI" },
],
```

Y **dentro** de `assets`:

```jsonc
"binding": "ASSETS",
"run_worker_first": ["/api/*"],
```

## 3.4 Solo si usas Astro

Vite ya reenvía `/api` al Worker. En `astro.config.mjs`, sustituye el bloque `vite` del final:

```js
vite: {
  plugins: [tailwindcss()],
  server: { proxy: { "/api": "http://localhost:8787" } },
},
```

En Astro llama siempre a la API **con barra final** (`/api/notas/`): con `trailingSlash: "always"`, sin ella `pnpm dev` responde 404.

## 3.5 Probar en local

```bash
pnpm exec wrangler types                      # genera los tipos de env
pnpm exec wrangler d1 migrations apply mi-db --local
pnpm build                                    # wrangler necesita dist/
pnpm exec wrangler dev                        # terminal 1: API en :8787
pnpm dev                                      # terminal 2: tu web
```

Abre `/api/notas/` en la dirección de tu web: verás el texto de ejemplo.

Repite `wrangler types` cada vez que cambies los bindings.

## 3.6 Guardar datos

Las consultas llevan siempre parámetros, nunca texto concatenado. Dentro de `fetch`, antes del último `return`:

```ts
if (path === "/api/notas" && request.method === "POST") {
  const body = await request.json<{ texto?: unknown }>().catch(() => null);
  const texto = typeof body?.texto === "string" ? body.texto.trim() : "";
  if (!texto || texto.length > 500) {
    return Response.json({ error: "Texto no válido" }, { status: 400 });
  }
  await env.DB.prepare("INSERT INTO notas (texto) VALUES (?)").bind(texto).run();
  return new Response(null, { status: 201 });
}
```

> Así, **cualquiera puede escribir**. Antes de publicarlo, ponlo tras un login o [Cloudflare Access](README.md#55-protección).

## Más tablas

```bash
pnpm exec wrangler d1 migrations create mi-db anadir_fecha     # crea el .sql para editar
pnpm exec wrangler d1 migrations apply mi-db --local
```

## Archivos (R2)

```bash
pnpm exec wrangler r2 bucket create mi-bucket
```

Añade a `wrangler.jsonc` y vuelve a ejecutar `wrangler types`:

```jsonc
"r2_buckets": [{ "binding": "FILES", "bucket_name": "mi-bucket" }],
```

```ts
await env.FILES.put(key, file.stream(), { httpMetadata: { contentType: file.type } });
const object = await env.FILES.get(key);
```

Valida tipo y tamaño antes de guardar. Para servirlos en público, conecta un dominio (`cdn.midominio.com`) al bucket.

## Extras

| Quiero | Cómo |
|---|---|
| Un secreto en la nube | `pnpm exec wrangler secret put NOMBRE` |
| Un secreto en local | Archivo `.dev.vars` con `NOMBRE=valor` |
| Tareas programadas | `"triggers": { "crons": ["0 3 * * *"] }` y un método `scheduled` |

## Siguiente paso

[Paso 4: GitHub](../github/README.md)
