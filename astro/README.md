[← Inicio](../README.md) · **Paso 2 de 6: crear una web con Astro**

# Astro

Para webs públicas. Genera HTML estático, sin servidor y con muy poco JavaScript.

## 2.1 Crear el proyecto

```bash
pnpm create astro@latest mi-web --template minimal
cd mi-web
```

Responde **sí** a instalar dependencias y a iniciar Git.

Borra lo que no vas a usar: la carpeta `.vscode/` y el archivo `AGENTS.md`.

## 2.2 Copiar los archivos

Copia **todo el contenido** de [`astro/archivos/`](archivos) en la raíz de `mi-web` (reemplaza lo que exista):

| Archivo | Para qué | Cambiar |
|---|---|---|
| `pnpm-workspace.yaml` | Permisos de instalación y parches de seguridad | Nada |
| `.node-version` | Versión de Node | Nada |
| `.prettierrc`, `.prettierignore` | Formato | Nada |
| `eslint.config.mjs` | Lint | Nada |
| `wrangler.jsonc` | Despliegue en Cloudflare | `name` |
| `public/_headers` | Seguridad y caché | Nada |
| `public/robots.txt` | Buscadores | El dominio |
| `public/theme.js` | Modo claro y oscuro | Nada |
| `src/styles/global.css` | Tailwind y colores | Los colores, si quieres |

## 2.3 Instalar paquetes

```bash
pnpm add tailwindcss @tailwindcss/vite @astrojs/sitemap @lucide/astro @fontsource/poppins
pnpm add -D eslint @eslint/js eslint-plugin-astro typescript-eslint typescript@~6.0.3 globals prettier prettier-plugin-astro wrangler
```

## 2.4 Editar `package.json`

Sustituye `engines` y `scripts`, y añade `packageManager`:

<!-- package.json -->
```json
{
  "packageManager": "pnpm@12.31.0",
  "engines": {
    "node": ">=26"
  },
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "astro": "astro",
    "deploy": "pnpm run build && wrangler deploy",
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  }
}
```

Las llaves exteriores son las del archivo: no las dupliques. En `packageManager` pon tu versión (`pnpm -v`).

## 2.5 Código de la web

**`astro.config.mjs`** (reemplaza todo y cambia `site`):

<!-- archivo: astro.config.mjs -->
```js
import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://midominio.com",
  trailingSlash: "always",
  integrations: [sitemap()],
  prefetch: { prefetchAll: true },
  // El resaltado de código usa estilos en línea que la CSP bloquearía.
  markdown: { syntaxHighlight: false },
  // Astro añade los hashes de sus scripts y estilos. Solo en build y preview.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
    },
  },
  // Fuentes servidas desde tu dominio: ninguna petición a Google.
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Poppins",
      cssVariable: "--font-poppins",
      fallbacks: ["system-ui", "sans-serif"],
      options: {
        variants: [400, 500, 600, 700].map((weight) => ({
          weight,
          style: "normal",
          src: [
            `@fontsource/poppins/files/poppins-latin-${weight}-normal.woff2`,
          ],
        })),
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
```

Crea la carpeta `src/layouts/`.

**`src/layouts/Layout.astro`** (nuevo; cambia «Mi Web»):

<!-- archivo: src/layouts/Layout.astro -->
```astro
---
import { Font } from "astro:assets";
import Moon from "@lucide/astro/icons/moon";
import Sun from "@lucide/astro/icons/sun";
import "../styles/global.css";

interface Props {
  title: string;
  description: string;
  noindex?: boolean;
}

const { title, description, noindex = false } = Astro.props;
const canonical = new URL(Astro.url.pathname, Astro.site);
const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Mi Web",
  url: Astro.site,
};
---

<!doctype html>
<html lang="es" class="motion-safe:scroll-smooth">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <script is:inline src="/theme.js"></script>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="sitemap" href="/sitemap-index.xml" />
    <title>{title}</title>
    <meta name="description" content={description} />
    {noindex ? (
      <meta name="robots" content="noindex" />
    ) : (
      <link rel="canonical" href={canonical} />
    )}
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={canonical} />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="es_ES" />
    <script
      type="application/ld+json"
      set:html={JSON.stringify(structuredData)}
    ></script>
    <Font cssVariable="--font-poppins" preload />
  </head>
  <body class="flex min-h-dvh flex-col font-sans antialiased">
    <a
      href="#contenido"
      class="fixed top-3 left-4 z-50 -translate-y-24 rounded-xl bg-brand px-4 py-2 text-on-brand focus:translate-y-0"
    >
      Saltar al contenido
    </a>
    <header class="mx-auto flex w-full max-w-5xl justify-between p-4">
      <a href="/" class="font-semibold">
        Mi Web
      </a>
      <button
        id="theme-toggle"
        type="button"
        aria-label="Cambiar tema"
        class="grid size-10 place-items-center rounded-xl hover:bg-soft"
      >
        <Moon class="size-5 dark:hidden" />
        <Sun class="hidden size-5 dark:block" />
      </button>
    </header>
    <main id="contenido" class="mx-auto w-full max-w-5xl flex-1 px-4">
      <slot />
    </main>
  </body>
</html>
```

**`src/pages/index.astro`** (reemplaza todo):

<!-- archivo: src/pages/index.astro -->
```astro
---
import Layout from "../layouts/Layout.astro";
---

<Layout title="Mi Web" description="Descripción corta de la web.">
  <h1 class="py-16 text-4xl font-bold tracking-tight">Mi Web</h1>
</Layout>
```

**`src/pages/404.astro`** (nuevo):

<!-- archivo: src/pages/404.astro -->
```astro
---
import Layout from "../layouts/Layout.astro";
---

<Layout
  title="Página no encontrada"
  description="Esta página no existe."
  noindex
>
  <div class="py-16 text-center">
    <h1 class="text-4xl font-bold">Página no encontrada</h1>
    <a href="/" class="mt-6 inline-block text-brand-fg underline">
      Volver
    </a>
  </div>
</Layout>
```

## 2.6 Arrancar y comprobar

```bash
pnpm dev                 # http://localhost:4321
pnpm run format
pnpm run lint
pnpm build
pnpm preview             # aquí sí actúa la CSP
```

## Siguiente paso

| Tu web necesita | Ve a |
|---|---|
| Nada más | [Paso 4: GitHub](../github/README.md) |
| Formulario de contacto | [Paso 3: Formulario](../cloudflare/formulario.md) |
| Base de datos sencilla o archivos | [Paso 3: D1 y R2](../cloudflare/datos.md) |
| PostgreSQL | [Paso 3: Prisma](../prisma/README.md) |

---

# Para entender el proyecto

```text
public/            # Se copia tal cual
src/
├── layouts/       # Layout.astro: <head>, cabecera y <slot />
├── pages/         # Cada archivo es una ruta: contacto.astro → /contacto/
└── styles/        # global.css
astro.config.mjs
wrangler.jsonc
```

## Configuración (`astro.config.mjs`)

| Opción | Para qué |
|---|---|
| `site` | Dominio real. Lo usan el canonical y el sitemap |
| `trailingSlash: "always"` | Una sola URL por página. Enlaza siempre con barra final |
| `integrations: [sitemap()]` | Genera `sitemap-index.xml` |
| `prefetch` | Precarga los enlaces: navegación casi instantánea |
| `security.csp` | CSP en una etiqueta `<meta>` con los hashes de tus scripts y estilos |
| `fonts` | Sirve las fuentes desde tu dominio |

Instalar una integración: `pnpm astro add sitemap`.

## Fuentes

Se instalan con `@fontsource/...` y las publica la [API de fuentes](https://docs.astro.build/en/guides/fonts/) de Astro, que añade `preload` y una fuente de reserva del mismo tamaño (sin saltos al cargar).

Para cambiar de fuente: instala el paquete, cambia `name`, `cssVariable` y `src` en la config, el `<Font />` del layout y `--font-sans` en `global.css`.

## Tailwind v4 y modo oscuro

Todo vive en [`global.css`](archivos/src/styles/global.css):

- `@import "tailwindcss";` y el plugin `@tailwindcss/vite`. Nada más.
- `@theme` define colores propios (`bg-page`, `text-mute`, `bg-brand`…).
- `html.dark` cambia las variables, así que no hace falta repetir clases `dark:`.
- `@custom-variant dark` permite `dark:hidden` y similares.

[`theme.js`](archivos/public/theme.js) aplica el tema antes de pintar. Cualquier botón con `id="theme-toggle"` lo alterna.

## Con la CSP activada

- **No uses `style="..."` en el HTML** ni `define:vars`: la CSP los bloquea. Usa clases.
- **No uses `<ClientRouter />`:** no es compatible. Para fundidos entre páginas, CSS nativo:

```css
@media (prefers-reduced-motion: no-preference) {
  @view-transition {
    navigation: auto;
  }
}
```

- Un script externo (Turnstile, analítica) hay que autorizarlo en `scriptDirective.resources`.
- No actúa con `pnpm dev`: comprueba con `pnpm build && pnpm preview` y mira la consola.

## Componentes, imágenes e iconos

- Imágenes en `src/assets/` con `<Image />` o `<Picture />` de `astro:assets`: convierte a WebP/AVIF y fija el tamaño. En `public/` no se optimizan.
- Iconos: `import Menu from "@lucide/astro/icons/menu";`
- Un componente con JavaScript lleva su propio `<script>`. No necesitas React para un menú.
- Menús desplegables sin JavaScript: atributo `popover` y `<details>`.

## Varios idiomas

Una ruta por idioma (`/`, `/en/`, `/de/`) desde un solo archivo:

```js
// astro.config.mjs
i18n: { locales: ["es", "en"], defaultLocale: "es" },
```

```astro
---
// src/pages/[...locale]/index.astro
export const getStaticPaths = () => [
  { params: { locale: undefined } }, // español, sin prefijo
  { params: { locale: "en" } },
];
const lang = Astro.currentLocale ?? "es";
---
```

Enlaces con `getRelativeLocaleUrl` de `astro:i18n`, `<html lang={lang}>` y un `hreflang` por idioma ([SEO](../buscadores/seo.md#varios-idiomas)).

## Variables de entorno

`PUBLIC_*` llega al navegador; el resto solo existe al compilar. Se leen con `import.meta.env.PUBLIC_API_URL`.

## Errores típicos

| Problema | Solución |
|---|---|
| Sin estilos o sin JS tras `build` | La CSP bloquea algo: mira la consola |
| El sitemap dice `midominio.com` | Cambia `site` y `public/robots.txt` |
| `pnpm install` falla por scripts ignorados | Añade el paquete a `allowBuilds` en `pnpm-workspace.yaml` |
| La 404 no aparece en Cloudflare | `"not_found_handling": "404-page"` en `wrangler.jsonc` |
