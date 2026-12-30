[← Inicio](../README.md) · **Paso 2 de 6: crear una app con Vite**

# Vite + React

Para apps tras un login. Es una SPA: un solo `index.html` y todo se pinta con JavaScript. Si tiene que salir en Google, usa [Astro](../astro/README.md).

## 2.1 Crear el proyecto

```bash
pnpm create vite@latest mi-app --template react-ts --eslint
cd mi-app
git init
```

Sin `--eslint` la plantilla trae Oxlint. Si pregunta si instalar y arrancar, responde que no.

Borra lo que sobra:

```text
src/App.css
src/index.css
src/assets/         (carpeta entera)
public/icons.svg
```

## 2.2 Copiar los archivos

Copia **todo el contenido** de [`vite/archivos/`](archivos) en la raíz de `mi-app` (reemplaza lo que exista):

| Archivo | Para qué | Cambiar |
|---|---|---|
| `pnpm-workspace.yaml` | Permisos de instalación | Nada |
| `.node-version` | Versión de Node | Nada |
| `.prettierignore` | Formato | Nada |
| `eslint.config.js` | Lint | Nada |
| `wrangler.jsonc` | Despliegue en Cloudflare | `name` |
| `public/_headers` | Seguridad y caché | Nada |
| `public/robots.txt` | Buscadores | El dominio |
| `public/sitemap.xml` | Buscadores | El dominio |
| `public/theme.js` | Modo claro y oscuro | Nada |
| `src/styles/global.css` | Tailwind y colores | Los colores, si quieres |

En un panel privado borra `public/sitemap.xml` y la línea `Sitemap:` de `robots.txt`.

## 2.3 Instalar paquetes

```bash
pnpm install
pnpm add react-router lucide-react @fontsource/poppins
pnpm add -D tailwindcss @tailwindcss/vite prettier wrangler
```

## 2.4 Editar `package.json`

Añade `packageManager` y estos scripts (los que ya existen se quedan):

<!-- package.json -->
```json
{
  "packageManager": "pnpm@12.31.0",
  "scripts": {
    "deploy": "pnpm run build && wrangler deploy",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  }
}
```

Las llaves exteriores son las del archivo: no las dupliques. En `packageManager` pon tu versión (`pnpm -v`).

## 2.5 Código de la app

**`vite.config.ts`** (reemplaza todo):

<!-- archivo: vite.config.ts -->
```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // En desarrollo /api va al Worker local (wrangler dev): mismo origen, sin CORS.
    proxy: { "/api": "http://localhost:8787" },
  },
});
```

**`index.html`** (reemplaza todo; cambia textos y dominio):

<!-- archivo: index.html -->
```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <script src="/theme.js"></script>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>Mi App</title>
    <meta name="description" content="Descripción corta de la app." />
    <!-- Panel privado: cambia a <meta name="robots" content="noindex" /> -->
    <link rel="canonical" href="https://midominio.com/" />
    <meta property="og:title" content="Mi App" />
    <meta property="og:description" content="Descripción corta de la app." />
    <meta property="og:url" content="https://midominio.com/" />
    <meta property="og:type" content="website" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**`src/main.tsx`** (reemplaza todo):

<!-- archivo: src/main.tsx -->
```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "./styles/global.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
```

**`src/App.tsx`** (reemplaza todo):

<!-- archivo: src/App.tsx -->
```tsx
import { Moon, Sun } from "lucide-react";
import { Link, Outlet, Route, Routes } from "react-router";

function Layout() {
  return (
    <div className="flex min-h-dvh flex-col font-sans antialiased">
      <header className="mx-auto flex w-full max-w-5xl justify-between p-4">
        <Link to="/" className="font-semibold">
          Mi App
        </Link>
        <button
          id="theme-toggle"
          type="button"
          aria-label="Cambiar tema"
          className="grid size-10 place-items-center rounded-xl hover:bg-soft"
        >
          <Moon className="size-5 dark:hidden" />
          <Sun className="hidden size-5 dark:block" />
        </button>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4">
        <Outlet />
      </main>
    </div>
  );
}

const Home = () => <h1 className="py-16 text-4xl font-bold">Mi App</h1>;

const NotFound = () => (
  <div className="py-16 text-center">
    <h1 className="text-4xl font-bold">Página no encontrada</h1>
    <Link to="/" className="mt-6 inline-block text-brand-fg underline">
      Volver
    </Link>
  </div>
);

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
```

## 2.6 Arrancar y comprobar

```bash
pnpm dev                 # http://localhost:5173
pnpm run format
pnpm run lint
pnpm build               # comprueba tipos y genera dist/
pnpm preview
```

## Siguiente paso

| Tu app necesita | Ve a |
|---|---|
| Nada más | [Paso 4: GitHub](../github/README.md) |
| Base de datos sencilla o archivos | [Paso 3: D1 y R2](../cloudflare/datos.md) |
| PostgreSQL | [Paso 3: Prisma](../prisma/README.md) |

---

# Para entender el proyecto

```text
public/          # Se copia tal cual
src/
├── styles/      # global.css
├── App.tsx      # Rutas
└── main.tsx     # Arranque y fuentes
index.html       # <head> y metadatos
vite.config.ts
wrangler.jsonc
```

## Rutas (React Router 8)

El paquete es `react-router`; `react-router-dom` ya no existe en la 8.

```tsx
<Routes>
  <Route element={<Layout />}>        {/* Cabecera común con <Outlet /> */}
    <Route index element={<Home />} />
    <Route path="ajustes" element={<Ajustes />} />
    <Route path="*" element={<NotFound />} />
  </Route>
</Routes>
```

- Navega con `<Link to="/ajustes">` y `useNavigate()`.
- Carga diferida: `const Ajustes = lazy(() => import("./pages/Ajustes"))` dentro de `<Suspense>`.
- Datos del servidor: `@tanstack/react-query` (caché, reintentos, estados de carga).

## API en desarrollo

`vite.config.ts` reenvía `/api` a `http://localhost:8787` (`wrangler dev`). Así las llamadas son relativas (`fetch("/api/me")`), sin CORS. En producción se consigue igual con un Worker en el mismo proyecto ([D1](../cloudflare/datos.md)).

Si la API vive en otro subdominio, usa `VITE_API_URL` y [CORS](../referencia/http.md#cors), y añade ese origen a `connect-src` en `_headers`.

## Variables de entorno

Solo `VITE_*` llega al código, y **todo eso es público**. Se leen con `import.meta.env.VITE_API_URL`.

```ts
// src/env.d.ts
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}
```

## Estilos, fuentes e iconos

- Tailwind v4 y modo oscuro: igual que en [Astro](../astro/README.md#tailwind-v4-y-modo-oscuro).
- Fuentes: `@fontsource/...` importado en `main.tsx`. Vite las copia a `dist/`.
- Iconos: `import { Menu } from "lucide-react";`

## Cosas de una SPA

- **404:** la ruta `*` muestra el aviso, pero el servidor responde 200. Si importa (URLs públicas), hace falta un Worker que cambie el estado.
- **Panel privado:** `<meta name="robots" content="noindex" />`, sin sitemap y sin `canonical`.
- **El login no está en el front:** ocultar una pantalla no protege nada. La API comprueba la sesión en cada petición.
- **CSP:** `script-src 'self'` en [`_headers`](archivos/public/_headers); por eso `theme.js` es un archivo y no un script en línea.

## Errores típicos

| Problema | Solución |
|---|---|
| Recargar `/ajustes` da 404 | `"not_found_handling": "single-page-application"` |
| `Cannot find module 'react-router-dom'` | Importa desde `react-router` |
| Variable de entorno `undefined` | Falta el prefijo `VITE_` o reiniciar `pnpm dev` |
| Aviso de Fast Refresh en ESLint | No exportes constantes junto a componentes |
