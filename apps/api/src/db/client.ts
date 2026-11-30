import { buildRepository } from "./sql-repo";
import { buildMemoryRepository } from "./memory-repo";
import { createD1Client } from "./drivers/d1";
import { createLibsqlWebClient } from "./drivers/libsql-web";
import { getPostgresFactory } from "./drivers/postgres-registry";
import type { DbDriver, Repository } from "./types";

/**
 * 运行时绑定。
 *
 * 所有数据库相关的字段都是可选的：选哪个驱动由 `DB_DRIVER` 或「谁存在用谁」决定，
 * 因此同一份代码可以跑在 Cloudflare Workers（D1）、Vercel/Netlify（libSQL 或 Postgres）
 * 以及本地 Node（任意一种）上。
 */
export type Env = {
  /** Cloudflare D1 绑定（wrangler.toml 里的 [[d1_databases]]） */
  DB?: D1Database;
  CORS_ORIGIN: string;
  ADMIN_PASSWORD: string;
  JWT_SECRET: string;

  /** 显式指定驱动：d1 | libsql | postgres | memory */
  DB_DRIVER?: string;
  /** Turso / libSQL（HTTP 协议，可在 Workers / Edge 上使用） */
  TURSO_DATABASE_URL?: string;
  TURSO_AUTH_TOKEN?: string;
  /** Postgres 连接串（Neon / Supabase / Railway / 自建） */
  DATABASE_URL?: string;
};

const SUPPORTED: DbDriver[] = ["d1", "libsql", "postgres", "memory"];

/**
 * 读取配置：优先 Workers 的 env 绑定，其次 process.env。
 * 这样同一份代码在 Cloudflare（绑定）和 Node/Vercel/Netlify（环境变量）上都能取到值。
 *
 * `env` 允许为 undefined：在 Node 运行时里 Hono 的 `c.env` 可能是空的，
 * 此时直接读 `process.env`。
 */
export function readEnv(env: Partial<Env> | undefined, key: string): string | undefined {
  const fromBinding = env ? (env as Record<string, unknown>)[key] : undefined;
  if (typeof fromBinding === "string" && fromBinding) return fromBinding;
  if (typeof process !== "undefined" && process.env?.[key]) {
    return process.env[key];
  }
  return undefined;
}

const envVar = (env: Env | undefined, key: keyof Env) => readEnv(env, key as string);

/** 未显式指定时按「哪个连接信息存在」推断，D1 绑定优先。 */
function resolveDriver(env: Env): DbDriver {
  const explicit = envVar(env, "DB_DRIVER")?.trim().toLowerCase();
  if (explicit) {
    if (!SUPPORTED.includes(explicit as DbDriver)) {
      throw new Error(
        `DB_DRIVER="${explicit}" 不支持，可选值：${SUPPORTED.join(" | ")}`,
      );
    }
    return explicit as DbDriver;
  }
  if (env.DB) return "d1";
  if (envVar(env, "TURSO_DATABASE_URL")) return "libsql";
  if (envVar(env, "DATABASE_URL")) return "postgres";
  return "memory";
}

/**
 * 驱动实例缓存。
 * Postgres 的 TCP 连接池不能每个请求新建，否则 serverless 下会迅速耗尽连接。
 */
const cache = new Map<string, Repository>();

function cacheKey(driver: DbDriver, env: Env): string {
  switch (driver) {
    case "d1":
      return "d1";
    case "libsql":
      return `libsql:${envVar(env, "TURSO_DATABASE_URL") ?? ""}`;
    case "postgres":
      return `postgres:${envVar(env, "DATABASE_URL") ?? ""}`;
    default:
      return "memory";
  }
}

export function getRepository(env: Env): Repository {
  const driver = resolveDriver(env);
  const key = cacheKey(driver, env);
  const cached = cache.get(key);
  if (cached) return cached;

  let repository: Repository;

  switch (driver) {
    case "d1": {
      if (!env.DB) {
        throw new Error("DB_DRIVER=d1 但缺少 D1 绑定（wrangler.toml 的 [[d1_databases]]）");
      }
      repository = buildRepository(createD1Client(env.DB), "d1");
      break;
    }
    case "libsql": {
      const url = envVar(env, "TURSO_DATABASE_URL");
      if (!url) throw new Error("DB_DRIVER=libsql 但缺少 TURSO_DATABASE_URL");
      repository = buildRepository(createLibsqlWebClient(url, envVar(env, "TURSO_AUTH_TOKEN")), "libsql");
      break;
    }
    case "postgres": {
      const url = envVar(env, "DATABASE_URL");
      if (!url) throw new Error("DB_DRIVER=postgres 但缺少 DATABASE_URL");
      const factory = getPostgresFactory();
      if (!factory) {
        throw new Error(
          "Postgres 驱动未注册：请在 Node / Vercel / Netlify 入口先调用 registerPostgresDriver()。" +
            "Cloudflare Workers 不支持 Postgres，请改用 D1 或 Turso。",
        );
      }
      repository = buildRepository(factory(url), "postgres");
      break;
    }
    default:
      repository = buildMemoryRepository();
  }

  cache.set(key, repository);
  return repository;
}
