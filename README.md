# Crear y publicar una web

Sigue los pasos en orden. En cada uno eliges tu caso, y al final de cada guía tienes el enlace al siguiente.

## Paso 1. Preparar el ordenador (solo una vez)

1. Instala [Node 26](https://nodejs.org) y [Git](https://git-scm.com).
2. En una terminal:

```bash
npm install -g pnpm
git config --global user.name "Tu Nombre"
git config --global user.email "tu@email.com"
node -v && pnpm -v && git --version
```

## Paso 2. Crear el proyecto

| ¿Tiene que salir en Google? | Ejemplos | Sigue |
|---|---|---|
| **Sí** | Landing, portfolio, blog | [Astro](astro/README.md) |
| **No**, va tras un login | Panel, herramienta | [Vite + React](vite/README.md) |

## Paso 3. Datos (solo si hacen falta)

| Necesitas | Sigue |
|---|---|
| Nada | Salta al paso 4 |
| Un formulario de contacto | [Formulario](cloudflare/formulario.md) |
| Una base de datos sencilla o subir archivos | [Cloudflare D1 y R2](cloudflare/datos.md) |
| PostgreSQL y una API propia | [Prisma](prisma/README.md) |

## Paso 4. Subir a GitHub

[GitHub](github/README.md)

## Paso 5. Desplegar

| Qué | Sigue |
|---|---|
| La web (Astro o Vite, con o sin D1 y formulario) | [Cloudflare](cloudflare/README.md) |
| La API de Prisma | [Servidor](servidor/README.md) |

## Paso 6. Publicar en buscadores

Solo webs públicas: [Buscadores](buscadores/README.md).

## Recorridos completos

| Proyecto | Orden |
|---|---|
| Landing | Astro → GitHub → Cloudflare → Buscadores |
| Landing con formulario | Astro → Formulario → GitHub → Cloudflare → Buscadores |
| Panel con datos sencillos | Vite → D1 → GitHub → Cloudflare |
| Panel con PostgreSQL | Vite → Prisma → GitHub → Cloudflare (web) y Servidor (API) |

## Carpetas

```text
astro/        Guía y archivos para webs públicas
vite/         Guía y archivos para apps y paneles
prisma/       API con PostgreSQL
cloudflare/   Desplegar, formulario, D1 y R2
github/       Subir el código y comprobaciones automáticas
servidor/     Desplegar la API en un VPS
buscadores/   Google, Bing, Brave, IndexNow y SEO
referencia/   Para consultar: cabeceras, HTTP, pnpm, atajos, PWA
```

Cada carpeta `archivos/` contiene lo que es siempre igual, con **la misma ruta que tendrá en tu proyecto**. El código que cambia en cada web va escrito dentro de la guía.

Para añadir guías nuevas: [cómo escribirlas](referencia/escribir-guias.md).
