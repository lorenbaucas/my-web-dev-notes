[← Inicio](../README.md) · **Paso 3 de 6: formulario de contacto**

# Formulario de contacto

Para una web de [Astro](../astro/README.md). El mensaje llega a tu correo; Turnstile frena a los bots.

## 3.1 En el panel de Cloudflare

1. Tu dominio → **Email → Email Routing**: actívalo y verifica el correo donde quieres recibir los mensajes.
2. **Turnstile → Add widget**: añade tu dominio y `localhost`. Guarda la *Site Key* y la *Secret Key*.

## 3.2 Copiar el Worker

| Copiar | A tu proyecto | Cambiar |
|---|---|---|
| [`cloudflare/archivos/formulario/worker.js`](archivos/formulario/worker.js) | `worker.js` (raíz) | La línea `FROM` |

## 3.3 Añadir líneas a `wrangler.jsonc`

Encima de `assets`:

```jsonc
"main": "worker.js",
"send_email": [{ "name": "EMAIL" }],
```

Y **dentro** de `assets`:

```jsonc
"binding": "ASSETS",
"run_worker_first": ["/api/*"],
```

Si ya seguiste [D1](datos.md), no cambies `main`: mete la función `contact` en `worker/index.ts`.

## 3.4 Crear la página

**`src/pages/contacto.astro`** (nuevo; cambia `TU_SITE_KEY`):

<!-- archivo: src/pages/contacto.astro -->
```astro
---
import Layout from "../layouts/Layout.astro";

const field = "w-full rounded-xl border border-line bg-card p-3";
---

<Layout title="Contacto" description="Escríbenos.">
  <form
    id="contacto"
    action="/api/contact"
    method="post"
    class="mx-auto grid max-w-md gap-3 py-12"
  >
    <h1 class="text-3xl font-bold">Contacto</h1>
    <input class={field} name="name" placeholder="Nombre" autocomplete="name" maxlength="100" required />
    <input class={field} name="email" type="email" placeholder="Email" autocomplete="email" maxlength="200" required />
    <textarea class={field} name="message" placeholder="Mensaje" rows="5" maxlength="4000" required></textarea>
    <div class="cf-turnstile" data-sitekey="TU_SITE_KEY"></div>
    <button class="rounded-xl bg-brand p-3 font-semibold text-on-brand hover:bg-brand-hover">
      Enviar
    </button>
    <p id="estado" role="status"></p>
  </form>
  <script
    is:inline
    src="https://challenges.cloudflare.com/turnstile/v0/api.js"
    async
    defer></script>
</Layout>

<script>
  const form = document.querySelector<HTMLFormElement>("#contacto");
  const status = document.querySelector("#estado");
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
    }).catch(() => null);
    if (status) {
      status.textContent = response?.ok
        ? "Mensaje enviado"
        : "No se ha podido enviar";
    }
    if (response?.ok) form.reset();
    (window as { turnstile?: { reset(): void } }).turnstile?.reset();
  });
</script>
```

## 3.5 Autorizar Turnstile

En `astro.config.mjs`, dentro de `security.csp`:

```js
scriptDirective: {
  resources: ["'self'", "https://challenges.cloudflare.com"],
},
```

Y añade a `directives`:

```js
"frame-src https://challenges.cloudflare.com",
```

## 3.6 Probar

Crea `.dev.vars` en la raíz:

```bash
CONTACT_TO=tu@email.com
TURNSTILE_SECRET=tu_secret_key
```

```bash
pnpm build
pnpm exec wrangler dev        # http://localhost:8787/contacto/
```

En local el correo no se envía: `wrangler` lo muestra en la terminal o lo guarda en un archivo. Los secretos de la nube se crean [al desplegar](README.md#53-según-tu-proyecto).

## Siguiente paso

[Paso 4: GitHub](../github/README.md)
