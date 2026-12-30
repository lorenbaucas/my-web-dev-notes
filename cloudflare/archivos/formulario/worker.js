// Formulario de contacto: comprueba Turnstile y te envía el mensaje por correo.
const FROM = "info@midominio.com"; // Dirección de tu dominio con Email Routing
const MAX = { name: 100, email: 200, message: 4000 };
const reply = (status) => new Response(null, { status });

async function contact(request, env) {
  if (request.method !== "POST") return reply(405);
  if (Number(request.headers.get("content-length")) > 32_000) return reply(413);
  const form = await request.formData().catch(() => null);
  if (!form) return reply(400);

  // El navegador cuenta cada salto de línea como 1, pero lo envía como 2.
  const value = (key) =>
    String(form.get(key) ?? "")
      .replace(/\r\n/g, "\n")
      .trim();
  if (Object.keys(MAX).some((key) => value(key).length > MAX[key]))
    return reply(400);
  const name = value("name").replace(/\s+/g, " ");
  const email = value("email");
  const message = value("message");
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return reply(400);

  // Los límites del formulario se pueden saltar: el servidor vuelve a comprobar.
  const check = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: String(form.get("cf-turnstile-response") ?? ""),
        remoteip: request.headers.get("cf-connecting-ip") ?? "",
      }),
    },
  )
    .then((response) => response.json())
    .catch(() => null);
  if (!check?.success) return reply(403);

  try {
    await env.EMAIL.send({
      from: { email: FROM, name: "Formulario web" },
      to: env.CONTACT_TO,
      // «Responder» contesta directamente al visitante.
      replyTo: { email, name },
      subject: `Contacto web: ${name}`.slice(0, 150),
      text: `Nombre: ${name}\nEmail: ${email}\n\n${message}`,
    });
  } catch (error) {
    console.error("Email:", error.code, error.message);
    return reply(502);
  }
  return reply(204);
}

export default {
  fetch(request, env) {
    return new URL(request.url).pathname === "/api/contact"
      ? contact(request, env)
      : env.ASSETS.fetch(request);
  },
};
