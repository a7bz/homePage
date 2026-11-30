import { pgTable, text, integer, boolean } from "drizzle-orm/pg-core";

/**
 * Postgres 版的表定义，列名与 `schema.ts`（SQLite）完全一致。
 * 仅用于 drizzle-kit 工具链；运行时查询走 `src/db/sql-repo.ts` 的手写 SQL。
 */
export const categories = pgTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameEn: text("name_en").notNull().default(""),
  icon: text("icon").notNull().default("link"),
  sort: integer("sort").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameEn: text("name_en").notNull().default(""),
  description: text("description").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  url: text("url").notNull(),
  repo: text("repo"),
  icon: text("icon").notNull().default(""),
  tags: text("tags").notNull().default("[]"),
  featured: boolean("featured").notNull().default(false),
  categoryId: text("category_id"),
  sort: integer("sort").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const socialLinks = pgTable("social_links", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  labelEn: text("label_en").notNull().default(""),
  url: text("url").notNull(),
  icon: text("icon").notNull().default("link"),
  sort: integer("sort").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const tracks = pgTable("tracks", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  artist: text("artist").notNull().default(""),
  url: text("url").notNull(),
  cover: text("cover").notNull().default(""),
  sort: integer("sort").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull(),
});
