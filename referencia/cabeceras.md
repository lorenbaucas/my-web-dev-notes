[← Inicio](../README.md)

# Cabeceras de seguridad y CSP

Plantillas listas: [`astro/…/_headers`](../astro/archivos/public/_headers) y [`vite/…/_headers`](../vite/archivos/public/_headers). Van en `public/`.

## Sintaxis de `_headers`

```text
/*                      # regla para todas las rutas
  X-Frame-Options: DENY

/assets/*               # solo esta carpeta
  Cache-Control: public, max-age=31536000, immutable

/incrustable/*
  ! X-Frame-Options     # quita una cabecera heredada
```

Solo se aplica a **archivos estáticos**. Lo que responde un Worker o tu API lleva las cabeceras en el código. Con `serve` en un VPS tampoco se lee.

## Qué hace cada una

| Cabecera | Protege de |
|---|---|
| `Content-Security-Policy` | Scripts y recursos inyectados (XSS) |
| `frame-ancestors` / `X-Frame-Options` | Que metan tu web en un iframe (clickjacking) |
| `Strict-Transport-Security` | Entrar por HTTP |
| `X-Content-Type-Options: nosniff` | Que el navegador adivine el tipo de un archivo |
| `Referrer-Policy` | Filtrar URLs completas a otros sitios |
| `Cross-Origin-Opener-Policy` | Acceso desde ventanas de otro origen |
| `Permissions-Policy` | Uso de cámara, micrófono o ubicación |

HSTS se queda guardado en el navegador durante `max-age`: actívalo cuando HTTPS funcione bien. Añade `includeSubDomains` solo si **todos** tus subdominios tienen HTTPS.

Si tu web usa la cámara o la ubicación, cambia `Permissions-Policy` a `geolocation=(self)`.

## CSP

Lista de lo que el navegador puede cargar. Lo que no esté, se bloquea.

| Directiva | Controla |
|---|---|
| `default-src` | Valor por defecto |
| `script-src` / `style-src` | JavaScript / CSS |
| `img-src` / `font-src` | Imágenes / fuentes |
| `connect-src` | `fetch`, WebSocket |
| `frame-src` | Iframes que tú incrustas |

- **Astro:** la genera `security.csp` en un `<meta>`. En `_headers` solo va `frame-ancestors`, que no funciona en `<meta>`.
- **Vite:** va entera en `_headers`. `style-src` lleva `'unsafe-inline'` porque muchas librerías ponen estilos en línea.
- Evita `'unsafe-inline'` y `'unsafe-eval'` en `script-src`.

| Si añades | Permite |
|---|---|
| Turnstile | `script-src` y `frame-src https://challenges.cloudflare.com` |
| API en otro dominio | `connect-src https://api.midominio.com` |
| Imágenes en un CDN | `img-src https://cdn.midominio.com` |
| Mapa incrustado | `frame-src` del proveedor |

Para probar una política sin romper nada, usa `Content-Security-Policy-Report-Only` y mira la consola.

## Comprobar

```bash
curl -I https://midominio.com
```

También [securityheaders.com](https://securityheaders.com).
