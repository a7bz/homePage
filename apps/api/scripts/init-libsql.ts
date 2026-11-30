/**
 * 初始化 Turso / libSQL 数据库（建表）。
 *
 *   TURSO_DATABASE_URL=libsql://xxx.turso.io TURSO_AUTH_TOKEN=xxx \
 *     pnpm --filter @homepage/api db:init:libsql
 *
 * 也可以用本地文件：TURSO_DATABASE_URL=file:./local.db
 */
import { createClient } from "@libsql/client";
import { readFileSync } from "node:fs";

const url = process.env.TURSO_DATABASE_URL;
if (!url) {
  console.error("缺少 TURSO_DATABASE_URL");
  process.exit(1);
}

const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

const ddl = readFileSync(new URL("../drizzle/0000_init.sql", import.meta.url), "utf8");
const statements = ddl
  .split("\n")
  .filter((line) => !line.trim().startsWith("--"))
  .join("\n")
  .split(";")
  .map((s) => s.trim())
  .filter(Boolean);

for (const statement of statements) {
  await client.execute(statement);
  console.log(`ok: ${statement.split("\n")[0].slice(0, 60)}…`);
}

console.log(`\n完成：${statements.length} 条语句已应用到 ${url}`);
client.close();
