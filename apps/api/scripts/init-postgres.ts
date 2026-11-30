/**
 * 初始化 Postgres 数据库（建表）。
 *
 *   DATABASE_URL=postgres://... pnpm --filter @homepage/api db:init:postgres
 *
 * 也可以直接用 psql：
 *   psql "$DATABASE_URL" -f apps/api/sql/0000_init.postgres.sql
 */
import postgres from "postgres";
import { readFileSync } from "node:fs";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("缺少 DATABASE_URL");
  process.exit(1);
}

const sql = postgres(url, { max: 1, prepare: false });
const ddl = readFileSync(new URL("../sql/0000_init.postgres.sql", import.meta.url), "utf8");

try {
  await sql.unsafe(ddl);
  console.log("完成：Postgres 表已创建");
} finally {
  await sql.end();
}
