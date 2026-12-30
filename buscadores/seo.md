[← Buscadores](README.md)

# SEO y vista al compartir

El `Layout.astro` de la [guía de Astro](../astro/README.md) ya trae casi todo.

## Metadatos

| Etiqueta | Regla |
|---|---|
| `<html lang="es">` | El idioma real de la página |
| `<title>` | Único por página, 50-60 caracteres |
| `description` | Única, unos 150 caracteres |
| `canonical` | URL absoluta y definitiva |
| `robots` `noindex` | Solo en 404, paneles y páginas privadas |

Un solo `<h1>` por página y encabezados en orden.

## Open Graph

Lo que se ve al compartir por WhatsApp o redes: `og:title`, `og:description`, `og:url`, `og:type` y `og:image`.

- Imagen de **1200×630**, PNG o JPG, en `public/og.png`.
- URL absoluta: `new URL("/og.png", Astro.site)`.
- Para verla en X añade `<meta name="twitter:card" content="summary_large_image" />`.

## JSON-LD

Datos para que el buscador entienda qué es la página.

| `@type` | Para |
|---|---|
| `WebSite` | Cualquier web |
| `Organization` / `LocalBusiness` | Empresa; con dirección, teléfono y horario |
| `BlogPosting` | Artículo |
| `Product` | Producto con precio |
| `FAQPage` | Preguntas visibles en la página |

Solo datos que también se ven en la web. Valida en [Rich Results Test](https://search.google.com/test/rich-results).

## robots.txt

En `public/`. Permite o impide **rastrear**, no esconde nada.

```text
User-agent: *
Allow: /

Sitemap: https://midominio.com/sitemap-index.xml
```

Para que una página no salga en Google usa `noindex` y **no** la bloquees aquí: si no puede rastrearla, no lee el `noindex`.

## Sitemap

- **Astro:** `@astrojs/sitemap` y `site` en la config. Para excluir: `sitemap({ filter: (page) => !page.includes("/privado/") })`.
- **Vite:** `public/sitemap.xml` a mano, solo URLs públicas.

## Varios idiomas

Una URL por idioma y en cada página un enlace a todas, incluida ella:

```html
<link rel="alternate" hreflang="es" href="https://midominio.com/" />
<link rel="alternate" hreflang="en" href="https://midominio.com/en/" />
<link rel="alternate" hreflang="x-default" href="https://midominio.com/" />
```

No redirijas a la fuerza según el navegador: los buscadores no verían los demás idiomas.

## Medir

PageSpeed Insights y Lighthouse (en las DevTools), siempre sobre el `build`, no sobre `pnpm dev`.
