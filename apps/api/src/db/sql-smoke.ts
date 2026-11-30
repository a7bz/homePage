/**
 * 真实 SQL 路径测试：用 libSQL 的本地 file 模式跑一遍 Repository。
 *
 *   pnpm --filter @homepage/api exec tsx src/db/sql-smoke.ts
 *
 * 这条路径与 Turso 线上完全一致（同一份 sql-repo.ts + 同一套 SQL 语句），
 * 因此能验证占位符、列映射、JSON / 布尔 / 可空字段、upsert、reorder。
 */
import { readFileSync, rmSync } from "node:fs";
import { createClient } from "@libsql/client";
import { buildRepository } from "./sql-repo";
import type { SqlClient } from "./types";

const dbFile = `./.tmp-sql-smoke-${process.pid}.db`;

const client = createClient({ url: `file:${dbFile}` });

const sqlClient: SqlClient = {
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

const results: string[] = [];
function check(name: string, ok: boolean, detail?: unknown) {
  results.push(`${ok ? "PASS" : "FAIL"}  ${name}`);
  if (!ok) {
    console.error(`\nFAIL ${name}`, detail);
    process.exitCode = 1;
  }
}

async function main() {
  // 用仓库里真实的迁移脚本建表（SQLite 版）；路径相对 apps/api（pnpm --filter 的工作目录）
  const ddl = readFileSync("drizzle/0000_init.sql", "utf8");
  const statements = ddl
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const statement of statements) await client.execute(statement);
  check("迁移脚本可执行", statements.length >= 5);

  const repo = buildRepository(sqlClient, "libsql");
  const stamp = () => new Date().toISOString();

  await repo.categories.create({
    id: "c1",
    name: "工具",
    nameEn: "Tools",
    icon: "link",
    sort: 0,
    createdAt: stamp(),
    updatedAt: stamp(),
  });
  check("category create", (await repo.categories.list()).length === 1);

  await repo.projects.create({
    id: "p1",
    name: "主页",
    nameEn: "Homepage",
    description: "描述",
    descriptionEn: "desc",
    url: "https://example.com",
    repo: null,
    icon: "",
    tags: ["vue", "hono"],
    featured: true,
    categoryId: "c1",
    sort: 0,
    createdAt: stamp(),
    updatedAt: stamp(),
  });

  const loaded = await repo.projects.get("p1");
  check("json 列往返", Array.isArray(loaded?.tags) && loaded.tags[1] === "hono", loaded);
  check("bool 列往返（存 0/1）", loaded?.featured === true, loaded);
  check("nullable 列往返", loaded?.repo === null, loaded);

  const raw = await sqlClient.all("SELECT featured, tags, repo FROM projects WHERE id = ?", ["p1"]);
  check("底层确实存 1 而非 true", raw[0]?.featured === 1, raw);
  check("底层 tags 是 JSON 字符串", typeof raw[0]?.tags === "string", raw);

  if (loaded) await repo.projects.update({ ...loaded, name: "改名", featured: false, tags: ["x"] });
  const updated = await repo.projects.get("p1");
  check("update 覆盖全部列", updated?.name === "改名" && updated.featured === false, updated);
  check("update 不丢 createdAt", updated?.createdAt === loaded?.createdAt, updated);
  check("update 后 tags 正确", updated?.tags[0] === "x", updated);

  await repo.projects.create({
    id: "p2",
    name: "二",
    nameEn: "",
    description: "",
    descriptionEn: "",
    url: "https://example.org",
    repo: null,
    icon: "",
    tags: [],
    featured: false,
    categoryId: null,
    sort: 9,
    createdAt: stamp(),
    updatedAt: stamp(),
  });
  await repo.projects.reorder(["p2", "p1"]);
  const ordered = await repo.projects.list();
  check("reorder 按 sort 生效", ordered[0].id === "p2", ordered.map((r) => [r.id, r.sort]));

  await repo.settings.set([
    ["siteName", "阿柒主页"],
    ["musicEnabled", false],
    ["typing", ["a", "b"]],
  ]);
  await repo.settings.set([["siteName", "改名后"]]);
  const settings = await repo.settings.getAll();
  check("settings upsert", settings.siteName === "改名后", settings);
  check("settings 类型保真", settings.musicEnabled === false && settings.typing?.length === 2, settings);

  await repo.categories.remove("c1");
  await repo.projects.clearCategory("c1");
  check("clearCategory 写入 NULL", (await repo.projects.get("p1"))?.categoryId === null);

  check("remove 返回布尔", (await repo.projects.remove("p2")) === true);
  check("重复 remove 返回 false", (await repo.projects.remove("p2")) === false);

  console.log(results.join("\n"));
  console.log(`\n${results.filter((r) => r.startsWith("PASS")).length}/${results.length} passed`);
  client.close();
  // Windows 上 SQLite 句柄释放有延迟，清理失败不影响测试结果
  try {
    rmSync(dbFile, { force: true });
  } catch {
    /* ignore */
  }
}

void main();
