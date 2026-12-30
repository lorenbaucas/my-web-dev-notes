import { createHash, randomBytes } from "node:crypto";
import cors from "cors";
import express, { type CookieOptions, type Request } from "express";
import { checkPassword, hashPassword } from "./password.ts";
import { db } from "./prisma/db.ts";

const PORT = Number(process.env.PORT ?? 3001);
const PRODUCTION = process.env.NODE_ENV === "production";
// Orígenes exactos (con https://, sin barra final), separados por comas.
const ORIGINS = (process.env.ALLOWED_ORIGINS ?? "").split(",").filter(Boolean);
const COOKIE = PRODUCTION ? "__Host-session" : "session";
const COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: PRODUCTION,
  sameSite: "lax",
  path: "/",
};
const DAY = 24 * 60 * 60 * 1000;
// Con un email inexistente se tarda lo mismo que con uno real.
const DUMMY_HASH = await hashPassword(randomBytes(16).toString("hex"));

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

function sessionToken(req: Request) {
  const match = new RegExp(`(?:^|; )${COOKIE}=([a-f0-9]+)`).exec(
    req.headers.cookie ?? "",
  );
  return match?.[1];
}

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: ORIGINS, credentials: true }));
app.use(express.json({ limit: "10kb" }));

// Las escrituras solo se aceptan desde tus webs (protección CSRF).
app.use((req, res, next) => {
  const origin = req.get("origin");
  if (req.method !== "GET" && origin && !ORIGINS.includes(origin)) {
    res.status(403).json({ error: "Origen no permitido" });
    return;
  }
  next();
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    res.status(400).json({ error: "Faltan datos" });
    return;
  }
  const user = await db.orm.public.User.first({ email: email.toLowerCase() });
  const valid = await checkPassword(password, user?.password ?? DUMMY_HASH);
  if (!user || !valid) {
    res.status(401).json({ error: "Email o contraseña incorrectos" });
    return;
  }
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + DAY);
  await db.orm.public.Session.create({
    tokenHash: hashToken(token),
    userId: user.id,
    expiresAt,
  });
  res.cookie(COOKIE, token, { ...COOKIE_OPTIONS, expires: expiresAt });
  res.json({ id: user.id, email: user.email });
});

app.get("/api/me", async (req, res) => {
  const token = sessionToken(req);
  const session =
    token &&
    (await db.orm.public.Session.include("user").first({
      tokenHash: hashToken(token),
    }));
  if (!session || session.expiresAt < new Date()) {
    res.status(401).json({ error: "Sin sesión" });
    return;
  }
  res.json({ id: session.user.id, email: session.user.email });
});

app.post("/api/logout", async (req, res) => {
  const token = sessionToken(req);
  if (token) {
    await db.orm.public.Session.where({
      tokenHash: hashToken(token),
    }).deleteFirst();
  }
  res.clearCookie(COOKIE, COOKIE_OPTIONS);
  res.status(204).end();
});

app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`));
