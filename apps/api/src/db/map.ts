import type { SqlDialect } from "./types";

export type FieldKind = "text" | "nullableText" | "int" | "bool" | "json";

export type Field = {
  /** 实体上的属性名（camelCase） */
  prop: string;
  /** 数据库列名（snake_case） */
  column: string;
  kind: FieldKind;
};

export type TableSpec = {
  table: string;
  fields: Field[];
};

export const projectsSpec: TableSpec = {
  table: "projects",
  fields: [
    { prop: "id", column: "id", kind: "text" },
    { prop: "name", column: "name", kind: "text" },
    { prop: "nameEn", column: "name_en", kind: "text" },
    { prop: "description", column: "description", kind: "text" },
    { prop: "descriptionEn", column: "description_en", kind: "text" },
    { prop: "url", column: "url", kind: "text" },
    { prop: "repo", column: "repo", kind: "nullableText" },
    { prop: "icon", column: "icon", kind: "text" },
    { prop: "tags", column: "tags", kind: "json" },
    { prop: "featured", column: "featured", kind: "bool" },
    { prop: "categoryId", column: "category_id", kind: "nullableText" },
    { prop: "sort", column: "sort", kind: "int" },
    { prop: "createdAt", column: "created_at", kind: "text" },
    { prop: "updatedAt", column: "updated_at", kind: "text" },
  ],
};

export const categoriesSpec: TableSpec = {
  table: "categories",
  fields: [
    { prop: "id", column: "id", kind: "text" },
    { prop: "name", column: "name", kind: "text" },
    { prop: "nameEn", column: "name_en", kind: "text" },
    { prop: "icon", column: "icon", kind: "text" },
    { prop: "sort", column: "sort", kind: "int" },
    { prop: "createdAt", column: "created_at", kind: "text" },
    { prop: "updatedAt", column: "updated_at", kind: "text" },
  ],
};

export const socialsSpec: TableSpec = {
  table: "social_links",
  fields: [
    { prop: "id", column: "id", kind: "text" },
    { prop: "label", column: "label", kind: "text" },
    { prop: "labelEn", column: "label_en", kind: "text" },
    { prop: "url", column: "url", kind: "text" },
    { prop: "icon", column: "icon", kind: "text" },
    { prop: "sort", column: "sort", kind: "int" },
    { prop: "createdAt", column: "created_at", kind: "text" },
    { prop: "updatedAt", column: "updated_at", kind: "text" },
  ],
};

export const tracksSpec: TableSpec = {
  table: "tracks",
  fields: [
    { prop: "id", column: "id", kind: "text" },
    { prop: "name", column: "name", kind: "text" },
    { prop: "artist", column: "artist", kind: "text" },
    { prop: "url", column: "url", kind: "text" },
    { prop: "cover", column: "cover", kind: "text" },
    { prop: "sort", column: "sort", kind: "int" },
    { prop: "createdAt", column: "created_at", kind: "text" },
    { prop: "updatedAt", column: "updated_at", kind: "text" },
  ],
};

/** 实体属性 → 数据库参数。sqlite 用 0/1 存布尔，postgres 用原生 boolean。 */
export function toParam(value: unknown, kind: FieldKind, dialect: SqlDialect): unknown {
  if (value === undefined) return null;
  if (value === null) return null;
  switch (kind) {
    case "bool": {
      const flag = Boolean(value);
      return dialect === "postgres" ? flag : flag ? 1 : 0;
    }
    case "json":
      return JSON.stringify(value ?? []);
    case "int":
      return typeof value === "number" ? value : Number(value) || 0;
    default:
      return value;
  }
}

/** 数据库行 → 实体属性。 */
export function fromColumn(value: unknown, kind: FieldKind): unknown {
  switch (kind) {
    case "bool":
      if (typeof value === "boolean") return value;
      if (typeof value === "number") return value !== 0;
      if (typeof value === "string") return value === "1" || value === "true";
      return false;
    case "json": {
      if (value === null || value === undefined) return [];
      if (typeof value === "string") {
        try {
          return JSON.parse(value);
        } catch {
          return [];
        }
      }
      return value;
    }
    case "int": {
      const n = typeof value === "number" ? value : Number(value);
      return Number.isFinite(n) ? n : 0;
    }
    case "nullableText":
      return value === null || value === undefined ? null : value;
    default:
      return value ?? "";
  }
}

export function rowToEntity<T>(spec: TableSpec, row: Record<string, unknown>): T {
  const entity: Record<string, unknown> = {};
  for (const field of spec.fields) {
    entity[field.prop] = fromColumn(row[field.column], field.kind);
  }
  return entity as T;
}

export function entityToParams(
  spec: TableSpec,
  entity: Record<string, unknown>,
  dialect: SqlDialect,
): unknown[] {
  return spec.fields.map((field) => toParam(entity[field.prop], field.kind, dialect));
}
