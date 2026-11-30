import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameEn: text("name_en").notNull().default(""),
  icon: text("icon").notNull().default("link"),
  sort: integer("sort").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameEn: text("name_en").notNull().default(""),
  description: text("description").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  url: text("url").notNull(),
  repo: text("repo"),
  icon: text("icon").notNull().default(""),
  tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default([]),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  categoryId: text("category_id"),
  sort: integer("sort").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const socialLinks = sqliteTable("social_links", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  labelEn: text("label_en").notNull().default(""),
  url: text("url").notNull(),
  icon: text("icon").notNull().default("link"),
  sort: integer("sort").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const tracks = sqliteTable("tracks", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  artist: text("artist").notNull().default(""),
  url: text("url").notNull(),
  cover: text("cover").notNull().default(""),
  sort: integer("sort").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull(),
});
