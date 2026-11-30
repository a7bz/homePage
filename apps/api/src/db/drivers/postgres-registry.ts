import type { SqlClient } from "../types";

/**
 * Postgres 驱动注册表。
 *
 * postgres.js 依赖 TCP（node:net / node:tls），无法在 Cloudflare Workers 里运行。
 * 为了不让它被打进 Worker 产物（体积会从 392KiB 涨到 655KiB），
 * `db/client.ts` 不静态引入它，改由 Node / Vercel / Netlify 的入口调用
 * `registerPostgresDriver()` 注入。
 */
type Factory = (connectionString: string) => SqlClient;

let factory: Factory | null = null;

export function registerPostgresDriver(fn: Factory) {
  factory = fn;
}

export function getPostgresFactory(): Factory | null {
  return factory;
}
