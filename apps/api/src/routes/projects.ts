import { Hono } from "hono";
import { projectInputSchema, projectSchema, reorderSchema } from "@homepage/shared";
import { getRepository, type Env } from "../db/client";
import { requireAuth } from "../lib/auth";

const now = () => new Date().toISOString();
const newId = () => crypto.randomUUID();
const rowSchema = projectSchema.omit({ id: true, createdAt: true, updatedAt: true });

export const projectsRoute = new Hono<{ Bindings: Env }>()
  .get("/", async (c) => {
    const rows = await getRepository(c.env).projects.list();
    return c.json(rows);
  })
  .post("/", requireAuth, async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = projectInputSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
    const repo = getRepository(c.env);
    const stamp = now();
    // 新项追加到末尾（sort 缺省时取当前最大值 +1）
    const sort = parsed.data.sort ?? (await repo.projects.list()).reduce((m, r) => Math.max(m, r.sort + 1), 0);
    const row = {
      id: newId(),
      ...rowSchema.parse({ ...parsed.data, sort }),
      createdAt: stamp,
      updatedAt: stamp,
    };
    await repo.projects.create(row);
    return c.json(row, 201);
  })
  .put("/reorder", requireAuth, async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
    await getRepository(c.env).projects.reorder(parsed.data.ids);
    return c.json({ ok: true });
  })
  .put("/:id", requireAuth, async (c) => {
    const id = c.req.param("id") ?? "";
    const body = await c.req.json().catch(() => null);
    const parsed = projectInputSchema.partial().safeParse(body);
    if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
    const repo = getRepository(c.env);
    const existing = await repo.projects.get(id);
    if (!existing) return c.json({ error: "Not found" }, 404);
    const patch = Object.fromEntries(
      Object.entries(parsed.data).filter(([, value]) => value !== undefined),
    );
    const updated = { ...existing, ...patch, updatedAt: now() };
    await repo.projects.update(updated);
    return c.json(updated);
  })
  .delete("/:id", requireAuth, async (c) => {
    const id = c.req.param("id") ?? "";
    const removed = await getRepository(c.env).projects.remove(id);
    if (!removed) return c.json({ error: "Not found" }, 404);
    return c.json({ ok: true });
  });
