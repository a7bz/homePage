/**
 * Node 自托管入口（Railway / Render / Docker / Fly.io / 本机裸跑）。
 *
 *   DB_DRIVER=memory PORT=8787 pnpm --filter @homepage/api dev:node
 *
 * Cloudflare Workers 走 `src/index.ts` 的 `export default app`，不会加载本文件，
 * 因此这里的 `postgres` 依赖不会进入 Worker 产物。
 */
import { serve } from "@hono/node-server";
import { registerPostgresDriver } from "./db/drivers/postgres-registry";
import { createPostgresClient } from "./db/drivers/postgres";
import { readEnv } from "./db/client";
import app from "./index";

registerPostgresDriver(createPostgresClient);

const port = Number(readEnv({}, "PORT") ?? 8787);

serve({ fetch: app.fetch, port }, (info) => {
  const driver = readEnv({}, "DB_DRIVER") ?? "auto";
  console.log(`[api] listening on http://localhost:${info.port} (DB_DRIVER=${driver})`);
});
