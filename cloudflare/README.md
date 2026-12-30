[← Inicio](../README.md) · **Paso 5 de 6: desplegar en Cloudflare**

# Desplegar en Cloudflare

Para webs de Astro y Vite, con o sin [D1](datos.md) y [formulario](formulario.md). Antes tienes que haber [subido el código a GitHub](../github/README.md).

## 5.1 Crear la cuenta

En [dash.cloudflare.com](https://dash.cloudflare.com). El plan gratuito sirve para empezar.

## 5.2 Conectar el repositorio

1. **Workers & Pages → Create → Import a repository**.
2. Autoriza GitHub y elige tu repo.
3. **Project name:** el mismo `name` que en `wrangler.jsonc`.
4. **Build command:** `pnpm run build`
5. **Deploy command:** `pnpm exec wrangler deploy`
6. **Deploy**.

Desde ahora, cada `git push` a `main` despliega solo. En un monorepo, crea un Worker por carpeta e indica su **Root directory**.

Sin GitHub, desde tu ordenador: `pnpm exec wrangler login` una vez y luego `pnpm run deploy`.

## 5.3 Según tu proyecto

| Si tienes | Haz, desde tu ordenador |
|---|---|
| Solo Astro o Vite | Nada más |
| D1 | `pnpm exec wrangler d1 migrations apply mi-db --remote`, y repítelo con cada migración nueva |
| Formulario | `pnpm exec wrangler secret put CONTACT_TO` y `pnpm exec wrangler secret put TURNSTILE_SECRET` |
| API con Prisma | La API va al [servidor](../servidor/README.md). Aquí, en **Settings → Build → Variables**, añade `VITE_API_URL` (Vite) o `PUBLIC_API_URL` (Astro) y vuelve a desplegar |

## 5.4 Dominio

**El tuyo (en tu cuenta):** en `wrangler.jsonc`, y despliega. Crea el DNS y el certificado solo.

```jsonc
"workers_dev": false,
"routes": [{ "pattern": "midominio.com", "custom_domain": true }],
```

Para `www`: una **Redirect Rule** de `www` al dominio raíz (con un registro DNS proxied para `www`).

**El de un cliente.** Un dominio propio en Workers exige que la zona esté en tu cuenta.

| Situación | Cómo |
|---|---|
| Acepta mover los nameservers | **Add a domain** en tu cuenta, plan Free, él cambia los nameservers y usas `custom_domain` |
| Conserva su DNS, solo un subdominio (`www`) | Proyecto en **Pages** → *Custom domains* → él crea `CNAME www → proyecto.pages.dev` |
| Muchos clientes con su propio dominio | **Cloudflare for SaaS** (custom hostnames) |

El dominio raíz en Pages también necesita la zona en tu cuenta. Con Pages, añade el dominio en el proyecto **antes** de crear el CNAME o dará error 522.

## 5.5 Protección

- DDoS y SSL vienen incluidos. Activa **Always Use HTTPS**.
- **WAF → Rate limiting rules:** limita `/api/` (el plan Free incluye una regla).
- Turnstile en formularios y logins.
- **Cloudflare Access** para paneles solo tuyos: login sin programarlo.


## Conceptos

| Concepto | Qué es |
|---|---|
| Worker | Tu proyecto en la red de Cloudflare |
| Assets | Archivos estáticos. Servirlos no cuenta como ejecución |
| `wrangler.jsonc` | Configuración del proyecto |
| Binding | Acceso a un recurso desde el código: `env.DB`, `env.FILES` |
| `compatibility_date` | Fija el comportamiento del runtime. Súbela de vez en cuando y prueba |

## Errores típicos

| Problema | Solución |
|---|---|
| `_headers` no se aplica | Solo afecta a archivos; lo que responde tu código lleva sus propias cabeceras |
| Tras el push no despliega | El nombre no coincide o falla el *Root directory* |
| `no such table` | Falta aplicar la migración con `--remote` |
| Secreto `undefined` en local | Falta en `.dev.vars` |
| Dominio propio da 522 | El CNAME existe pero no está añadido en el proyecto |

Registros en directo: `pnpm exec wrangler tail`.

## Siguiente paso

¿Es una web pública? [Paso 6: Buscadores](../buscadores/README.md).
