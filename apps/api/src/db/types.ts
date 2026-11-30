import type { Category, Project, Settings, SocialLink, Track } from "@homepage/shared";

/** 支持的数据库驱动。 */
export type DbDriver = "d1" | "libsql" | "postgres" | "memory";

/** 底层 SQL 方言：sqlite 系（D1 / libSQL）与 postgres 的差异只在占位符。 */
export type SqlDialect = "sqlite" | "postgres";

/** 最薄的 SQL 执行接口，各驱动只需实现这两个方法。 */
export type SqlClient = {
  dialect: SqlDialect;
  /** 返回行数组（列名为数据库原始 snake_case）。 */
  all(sql: string, params?: unknown[]): Promise<Record<string, unknown>[]>;
  /** 执行写操作，返回受影响行数。 */
  run(sql: string, params?: unknown[]): Promise<number>;
};

/** 单表 CRUD。 */
export type CrudRepository<T> = {
  list(): Promise<T[]>;
  get(id: string): Promise<T | null>;
  create(row: T): Promise<T>;
  /** 整行覆盖更新（调用方负责合并出完整行）。 */
  update(row: T): Promise<T>;
  remove(id: string): Promise<boolean>;
  reorder(ids: string[]): Promise<void>;
};

export type ProjectRepository = CrudRepository<Project> & {
  /** 分类被删除后，把其下项目置为未分类。 */
  clearCategory(categoryId: string): Promise<void>;
};

export type SettingsRepository = {
  getAll(): Promise<Partial<Settings>>;
  set(entries: [string, unknown][]): Promise<void>;
};

export type Repository = {
  driver: DbDriver;
  projects: ProjectRepository;
  categories: CrudRepository<Category>;
  socials: CrudRepository<SocialLink>;
  tracks: CrudRepository<Track>;
  settings: SettingsRepository;
};
