[← Inicio](../README.md)

# PWA (instalar como app)

Solo si alguien la va a instalar. En una landing no aporta.

## Sin dependencias

Basta un manifiesto e iconos; no hace falta service worker para poder instalarla.

```json
// public/manifest.webmanifest (sin este comentario)
{
  "name": "Mi App",
  "short_name": "Mi App",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#18181b",
  "theme_color": "#2563eb",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

```html
<link rel="manifest" href="/manifest.webmanifest" />
<link rel="apple-touch-icon" href="/icon-192.png" />
<meta name="theme-color" content="#2563eb" />
```

Para que `maskable` no recorte el logo, déjale un margen alrededor.

## Con modo sin conexión

Ahí sí hace falta service worker: `vite-plugin-pwa` (Vite) o `@vite-pwa/astro` (Astro). Sigue [su documentación](https://vite-pwa-org.netlify.app/) y prueba con cuidado: una caché mal puesta deja a los usuarios en una versión vieja.

## Comprobar

DevTools → **Application → Manifest**, sobre `pnpm preview` o producción.
