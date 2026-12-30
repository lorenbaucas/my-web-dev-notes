[← Inicio](../README.md)

# HTTP

## Códigos

| Código | Nombre | Cuándo |
|---|---|---|
| 200 | OK | Correcto |
| 201 | Created | Recurso creado |
| 202 | Accepted | Recibido, se procesará |
| 204 | No Content | Correcto y sin cuerpo |
| 301 / 308 | Movido permanente | Cambio de URL definitivo |
| 302 / 307 | Temporal | Redirección puntual |
| 304 | Not Modified | Sirve la copia en caché |
| 400 | Bad Request | Petición mal formada |
| 401 | Unauthorized | Sin sesión o no válida |
| 403 | Forbidden | Con sesión, pero sin permiso |
| 404 | Not Found | No existe |
| 405 | Method Not Allowed | Método equivocado |
| 409 | Conflict | Duplicado o choque de estado |
| 413 | Content Too Large | Cuerpo demasiado grande |
| 422 | Unprocessable Content | Datos que no validan |
| 429 | Too Many Requests | Límite superado |
| 500 | Internal Server Error | Fallo tuyo |
| 502 | Bad Gateway | El proxy recibe mal la respuesta |
| 503 | Service Unavailable | Caído o sobrecargado |

Cloudflare: **521** servidor apagado, **522** sin respuesta, **525/526** certificado del origen.

## CORS

El navegador bloquea que `app.midominio.com` lea respuestas de `api.midominio.com` salvo que la API lo permita.

```text
Access-Control-Allow-Origin: https://app.midominio.com
Access-Control-Allow-Credentials: true
```

- El origen es protocolo + dominio + puerto, sin barra final.
- Con cookies no vale `*`, y el front usa `fetch(url, { credentials: "include" })`.
- CORS no protege la API: `curl` lo ignora. La protege comprobar la sesión.
- Con proxy o service binding (mismo origen) no lo necesitas.

## Cookies de sesión

```text
Set-Cookie: __Host-session=…; Path=/; Secure; HttpOnly; SameSite=Lax
```

| Atributo | Efecto |
|---|---|
| `HttpOnly` | JavaScript no puede leerla |
| `Secure` | Solo HTTPS |
| `SameSite=Lax` | No se envía en peticiones desde otros sitios |
| `__Host-` | Obliga a `Secure`, `Path=/` y sin `Domain` |

*Origen* y *sitio* no son lo mismo: `app.midominio.com` y `api.midominio.com` son distinto origen pero el mismo sitio, así que `Lax` funciona. Guarda la sesión en cookie, no en `localStorage`.

## Caché

| Recurso | `Cache-Control` |
|---|---|
| Archivos con hash en el nombre | `public, max-age=31536000, immutable` |
| HTML | `public, max-age=0, must-revalidate` (por defecto en Cloudflare) |
| Datos privados | `no-store` |
