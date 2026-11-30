import type { SqlDialect } from "./types";

/**
 * 把 `?` 占位符转成 postgres 的 `$1..$n`。
 * 我们的 SQL 从不内联字面量，所以简单顺序替换是安全的。
 */
export function toPlaceholders(sql: string, dialect: SqlDialect): string {
  if (dialect === "sqlite") return sql;
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}
