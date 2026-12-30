// API en el mismo dominio que la web: solo se ejecuta en /api/*.
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    // Se admite con y sin barra final.
    const path = pathname.replace(/\/$/, "");

    if (path === "/api/notas" && request.method === "GET") {
      const { results } = await env.DB.prepare(
        "SELECT id, texto FROM notas ORDER BY id DESC LIMIT 100",
      ).all();
      return Response.json(results);
    }
    return Response.json({ error: "No existe" }, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
