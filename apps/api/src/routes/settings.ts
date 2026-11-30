import { Hono } from "hono";
import { settingsInputSchema } from "@homepage/shared";
import { getRepository, type Env } from "../db/client";
import { requireAuth } from "../lib/auth";

export const settingsRoute = new Hono<{ Bindings: Env }>()
  .get("/", async (c) => {
    const result = await getRepository(c.env).settings.getAll();
    return c.json(result);
  })
  .put("/", requireAuth, async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = settingsInputSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
    const entries = Object.entries(parsed.data).filter(([, v]) => v !== undefined);
    await getRepository(c.env).settings.set(entries);
    return c.json({ ok: true });
  });
