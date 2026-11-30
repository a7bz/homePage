import { createClient } from "@libsql/client/web";
import type { SqlClient } from "../types";

/**
 * Turso / libSQL（HTTP 协议版）。
 * 只依赖 `fetch`，因此可以直接跑在 Cloudflare Workers、Deno、Bun 和浏览器里。
 */
export function createLibsqlWebClient(url: string, authToken?: string): SqlClient {
  const client = createClient({ url, authToken });

  return {
    dialect: "sqlite",
    async all(sql, params = []) {
      const result = await client.execute({ sql, args: params as never[] });
      return result.rows as unknown as Record<string, unknown>[];
    },
    async run(sql, params = []) {
      const result = await client.execute({ sql, args: params as never[] });
      return result.rowsAffected ?? 0;
    },
  };
}
