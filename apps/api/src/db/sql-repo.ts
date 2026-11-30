import type { Category, Project, Settings, SocialLink, Track } from "@homepage/shared";
import {
  categoriesSpec,
  entityToParams,
  projectsSpec,
  rowToEntity,
  socialsSpec,
  tracksSpec,
  type TableSpec,
} from "./map";
import { toPlaceholders } from "./dialect";
import type {
  CrudRepository,
  ProjectRepository,
  Repository,
  SettingsRepository,
  SqlClient,
} from "./types";

function makeCrud<T extends { id: string; sort: number; updatedAt: string }>(
  client: SqlClient,
  spec: TableSpec,
): CrudRepository<T> {
  const columns = spec.fields.map((f) => f.column);
  const idIndex = columns.indexOf("id");
  const insertPlaceholders = columns.map(() => "?").join(", ");
  const setClause = columns
    .filter((c) => c !== "id")
    .map((c) => `${c} = ?`)
    .join(", ");

  const query = (sql: string) => toPlaceholders(sql, client.dialect);

  return {
    async list() {
      const rows = await client.all(
        query(`SELECT * FROM ${spec.table} ORDER BY sort ASC, created_at ASC`),
      );
      return rows.map((row) => rowToEntity<T>(spec, row));
    },

    async get(id) {
      const rows = await client.all(query(`SELECT * FROM ${spec.table} WHERE id = ?`), [id]);
      return rows[0] ? rowToEntity<T>(spec, rows[0]) : null;
    },

    async create(row) {
      const params = entityToParams(spec, row as unknown as Record<string, unknown>, client.dialect);
      await client.run(
        query(`INSERT INTO ${spec.table} (${columns.join(", ")}) VALUES (${insertPlaceholders})`),
        params,
      );
      return row;
    },

    async update(row) {
      const params = entityToParams(spec, row as unknown as Record<string, unknown>, client.dialect);
      // SET 覆盖除 id 外的所有列 → 参数顺序：非 id 列（保持原顺序）+ id
      const setParams = params.filter((_, index) => index !== idIndex);
      await client.run(query(`UPDATE ${spec.table} SET ${setClause} WHERE id = ?`), [
        ...setParams,
        row.id,
      ]);
      return row;
    },

    async remove(id) {
      const changed = await client.run(query(`DELETE FROM ${spec.table} WHERE id = ?`), [id]);
      return changed > 0;
    },

    async reorder(ids) {
      const stamp = new Date().toISOString();
      for (let index = 0; index < ids.length; index++) {
        await client.run(
          query(`UPDATE ${spec.table} SET sort = ?, updated_at = ? WHERE id = ?`),
          [index, stamp, ids[index]],
        );
      }
    },
  };
}

function makeSettings(client: SqlClient): SettingsRepository {
  const query = (sql: string) => toPlaceholders(sql, client.dialect);

  return {
    async getAll() {
      const rows = await client.all(query('SELECT "key", "value" FROM settings'));
      const result: Record<string, unknown> = {};
      for (const row of rows) {
        const key = String(row.key);
        const raw = row.value;
        if (typeof raw === "string") {
          try {
            result[key] = JSON.parse(raw);
          } catch {
            result[key] = raw;
          }
        } else {
          result[key] = raw;
        }
      }
      return result as Partial<Settings>;
    },

    async set(entries) {
      const stamp = new Date().toISOString();
      for (const [key, value] of entries) {
        await client.run(
          query(
            `INSERT INTO settings ("key", "value", updated_at) VALUES (?, ?, ?)
             ON CONFLICT ("key") DO UPDATE SET "value" = EXCLUDED."value", updated_at = EXCLUDED.updated_at`,
          ),
          [key, JSON.stringify(value), stamp],
        );
      }
    },
  };
}

export function buildRepository(client: SqlClient, driver: Repository["driver"]): Repository {
  const projects: ProjectRepository = {
    ...makeCrud<Project>(client, projectsSpec),
    async clearCategory(categoryId) {
      await client.run(
        toPlaceholders(
          "UPDATE projects SET category_id = NULL, updated_at = ? WHERE category_id = ?",
          client.dialect,
        ),
        [new Date().toISOString(), categoryId],
      );
    },
  };

  return {
    driver,
    projects,
    categories: makeCrud<Category>(client, categoriesSpec),
    socials: makeCrud<SocialLink>(client, socialsSpec),
    tracks: makeCrud<Track>(client, tracksSpec),
    settings: makeSettings(client),
  };
}

/** 供 seed / 自检脚本使用：直接拿到底层 SQL 客户端。 */
export type { TableSpec };
export { rowToEntity, entityToParams };
