import { hashPassword } from "./password.ts";
import { db } from "./prisma/db.ts";

const email = "admin@example.com";
const password = process.env.SEED_PASSWORD ?? "cambia-esta-clave";

await db.orm.public.User.upsert({
  create: { email, password: await hashPassword(password) },
  update: {},
  conflictOn: ["email"],
});
await db.close();
console.log(`Usuario de prueba: ${email}`);
