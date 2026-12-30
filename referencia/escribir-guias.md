[← Inicio](../README.md)

# Cómo escribir una guía nueva

1. Arriba: enlace a Inicio y número de paso.
2. Cuándo usarla, en dos líneas.
3. Pasos numerados: comando, archivos que copiar, paquetes, líneas de `package.json`, código.
4. Siguiente paso, con un enlace por cada caso.
5. Debajo, conceptos y errores típicos.

Normas:

- A `archivos/` solo va lo que es igual en todos los proyectos.
- Si algo ya está explicado, se enlaza.
- Prueba la guía creando un proyecto de cero y siguiéndola al pie de la letra.
- Sin secretos ni datos de clientes; usa `midominio.com`.

## Reglas para todos los proyectos

- **Nada de terceros sin necesidad:** fuentes, iconos y scripts salen de tu dominio. Nunca Google Fonts por enlace.
- **Tailwind v4 solo en CSS:** sin `tailwind.config`; modo oscuro con `@custom-variant` y variables.
- **Iconos:** `lucide` (`@lucide/astro` o `lucide-react`).
- **Seguridad:** `_headers` y CSP desde el primer día. Ningún secreto en el repo ni en variables `PUBLIC_` / `VITE_`.
- **Móvil primero**, con contraste revisado en claro y oscuro.
- **Antes de subir:** `pnpm run format && pnpm run lint && pnpm run build`.

## Versiones de referencia

Comprobadas el 27-12-2026.

| Paquete | Versión | Paquete | Versión |
|---|---|---|---|
| Node | 26 | Tailwind CSS | 4.3 |
| pnpm | 12.31 | TypeScript | 6.0 (aún no 7) |
| Astro | 7.5 | ESLint | 10 |
| Vite | 8.4 | Wrangler | 4.177 |
| React | 19.3 | Prisma | 8.0 |
| React Router | 8.5 | PostgreSQL | 19 |

TypeScript se queda en 6 porque `typescript-eslint` todavía no admite la 7.
