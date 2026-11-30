import postgres from "postgres";
import type { SqlClient } from "../types";

/**
 * Postgres（Neon / Supabase / Railway / 自建）。
 *
 * postgres.js 需要 TCP 连接，因此只能跑在 Node、Bun、Deno 运行时，
 * 不能用于 Cloudflare Workers（Workers 请用 D1 或 Turso）。
 */
export function createPostgresClient(connectionString: string): SqlClient {
  const sql = postgres(connectionString, {
    // serverless 环境连接数很少，单连接 + 短 idle 更稳
    max: 1,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
  });

  return {
    dialect: "postgres",
    async all(statement, params = []) {
      const rows = await sql.unsafe(statement, params as never[]);
      return rows as unknown as Record<string, unknown>[];
    },
    async run(statement, params = []) {
      const rows = await sql.unsafe(statement, params as never[]);
      return rows.count ?? rows.length ?? 0;
    },
  };
}
