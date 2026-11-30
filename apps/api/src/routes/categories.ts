import { Hono } from "hono";
import { categoryInputSchema, categorySchema, reorderSchema } from "@homepage/shared";
import { getRepository, type Env } from "../db/client";
import { requireAuth } from "../lib/auth";

const now = () => new Date().toISOString();
const newId = () => crypto.randomUUID();
const rowSchema = categorySchema.omit({ id: true, createdAt: true, updatedAt: true });

export const categoriesRoute = new Hono<{ Bindings: Env }>()
  .get("/", async (c) => {
    const rows = await getRepository(c.env).categories.list();
    return c.json(rows);
  })
  .post("/", requireAuth, async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = categoryInputSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
    const repo = getRepository(c.env);
    const stamp = now();
    const sort =
      parsed.data.sort ?? (await repo.categories.list()).reduce((m, r) => Math.max(m, r.sort + 1), 0);
    const row = {
      id: newId(),
      ...rowSchema.parse({ ...parsed.data, sort }),
      createdAt: stamp,
      updatedAt: stamp,
    };
    await repo.categories.create(row);
    return c.json(row, 201);
  })
  .put("/reorder", requireAuth, async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
    await getRepository(c.env).categories.reorder(parsed.data.ids);
    return c.json({ ok: true });
  })
  .put("/:id", requireAuth, async (c) => {
    const id = c.req.param("id") ?? "";
    const body = await c.req.json().catch(() => null);
    const parsed = categoryInputSchema.partial().safeParse(body);
    if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
    const repo = getRepository(c.env);
    const existing = await repo.categories.get(id);
    if (!existing) return c.json({ error: "Not found" }, 404);
    const patch = Object.fromEntries(
      Object.entries(parsed.data).filter(([, value]) => value !== undefined),
    );
    const updated = { ...existing, ...patch, updatedAt: now() };
    await repo.categories.update(updated);
    return c.json(updated);
  })
  .delete("/:id", requireAuth, async (c) => {
    const id = c.req.param("id") ?? "";
    const repo = getRepository(c.env);
    const removed = await repo.categories.remove(id);
    if (!removed) return c.json({ error: "Not found" }, 404);
    // 分类删除后，其下项目归为「未分类」，避免首页分组丢失
    await repo.projects.clearCategory(id);
    return c.json({ ok: true });
  });
