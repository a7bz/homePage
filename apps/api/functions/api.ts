import { registerPostgresDriver } from "../src/db/drivers/postgres-registry";
import { createPostgresClient } from "../src/db/drivers/postgres";
import { normalizeRequest } from "../src/lib/platform";
import app from "../src/index";

/**
 * 平台入口（Netlify 与 Vercel 共用）。
 *
 * 用的是 Web 标准的 `(Request) => Response` 形态，两个平台都原生支持，
 * 因此不依赖任何平台专用适配器包。
 *
 * - Netlify：`netlify.toml` 把 functions.directory 指向本目录，
 *   暴露为 `/.netlify/functions/api`，再由 `_redirects` 把 `/api/*` 重写过来。
 * - Vercel：仓库根 `api/index.ts` 只是 re-export 本文件（这样打包器从本目录
 *   解析 `postgres` 等依赖，根目录没有 node_modules）。
 *
 * 数据库：D1 在这两个平台不可用，请设置 DATABASE_URL（Postgres）
 * 或 TURSO_DATABASE_URL + TURSO_AUTH_TOKEN（libSQL）。
 */
export const config = { runtime: "nodejs20.x" };

registerPostgresDriver(createPostgresClient);

export default function handler(request: Request): Promise<Response> {
  return app.fetch(normalizeRequest(request));
}
