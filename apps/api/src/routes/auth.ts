import { Hono } from "hono";
import { loginSchema } from "@homepage/shared";
import { readEnv, type Env } from "../db/client";
import { requireAuth, signToken } from "../lib/auth";

export const authRoute = new Hono<{ Bindings: Env }>()
  .post("/login", async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: "Invalid body" }, 400);
    const password = readEnv(c.env, "ADMIN_PASSWORD");
    if (!password) return c.json({ error: "ADMIN_PASSWORD not configured" }, 500);
    if (parsed.data.password !== password) {
      return c.json({ error: "Invalid password" }, 401);
    }
    const secret = readEnv(c.env, "JWT_SECRET");
    if (!secret) return c.json({ error: "JWT_SECRET not configured" }, 500);
    const token = await signToken(secret);
    return c.json({ token });
  })
  /** 供后台在启动时校验本地 token 是否仍然有效 */
  .get("/check", requireAuth, (c) => c.json({ ok: true }));
