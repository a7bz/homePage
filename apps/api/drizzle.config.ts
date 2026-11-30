import type { Config } from "drizzle-kit";

/**
 * Drizzle 只用于生成 / 推送 schema，运行时不再依赖它（见 `src/db/`）。
 *
 * 两套 schema 对应两套方言：
 * - SQLite（D1 / libSQL）：`src/db/schema.ts` + `drizzle/0000_init.sql`
 * - Postgres：`src/db/schema.postgres.ts` + `sql/0000_init.postgres.sql`
 *
 * 本项目迁移是手写 SQL（没有 drizzle journal），所以这里主要给
 * `drizzle-kit push` 这类临时操作使用。用 `DB_DRIVER=postgres` 切换。
 */
const isPostgres = (process.env.DB_DRIVER ?? "").toLowerCase() === "postgres";

const sqlite: Config = {
  schema: "./src/db/schema.ts",
  // D1 迁移目录，必须与 wrangler.toml 的 migrations_dir 一致。
  out: "./drizzle",
  dialect: "sqlite",
  driver: "d1-http",
};

const postgres: Config = {
  schema: "./src/db/schema.postgres.ts",
  // 不能放 ./drizzle：wrangler d1 migrations apply 会执行该目录下所有 .sql。
  out: "./sql",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
};

export default isPostgres ? postgres : sqlite;
