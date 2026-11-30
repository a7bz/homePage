import type { SqlClient } from "../types";

/**
 * Cloudflare D1。
 * 用 `prepare().bind()` 而不是直接拼接，参数化由 D1 负责。
 */
export function createD1Client(db: D1Database): SqlClient {
  return {
    dialect: "sqlite",
    async all(sql, params = []) {
      const statement = db.prepare(sql);
      const bound = params.length ? statement.bind(...params) : statement;
      const result = await bound.all<Record<string, unknown>>();
      return result.results ?? [];
    },
    async run(sql, params = []) {
      const statement = db.prepare(sql);
      const bound = params.length ? statement.bind(...params) : statement;
      const result = await bound.run();
      return result.meta?.changes ?? 0;
    },
  };
}
