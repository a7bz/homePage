-- Postgres / Neon / Supabase 建表脚本
-- 与 drizzle/0000_init.sql（SQLite）字段一一对应，只是类型不同。
-- 用法：psql "$DATABASE_URL" -f drizzle/0000_init.postgres.sql

CREATE TABLE IF NOT EXISTS categories (
  id          text PRIMARY KEY,
  name        text NOT NULL,
  name_en     text NOT NULL DEFAULT '',
  icon        text NOT NULL DEFAULT 'link',
  sort        integer NOT NULL DEFAULT 0,
  created_at  text NOT NULL,
  updated_at  text NOT NULL
);

CREATE TABLE IF NOT EXISTS projects (
  id              text PRIMARY KEY,
  name            text NOT NULL,
  name_en         text NOT NULL DEFAULT '',
  description     text NOT NULL DEFAULT '',
  description_en  text NOT NULL DEFAULT '',
  url             text NOT NULL,
  repo            text,
  icon            text NOT NULL DEFAULT '',
  tags            text NOT NULL DEFAULT '[]',
  featured        boolean NOT NULL DEFAULT false,
  category_id     text,
  sort            integer NOT NULL DEFAULT 0,
  created_at      text NOT NULL,
  updated_at      text NOT NULL
);

CREATE TABLE IF NOT EXISTS social_links (
  id          text PRIMARY KEY,
  label       text NOT NULL,
  label_en    text NOT NULL DEFAULT '',
  url         text NOT NULL,
  icon        text NOT NULL DEFAULT 'link',
  sort        integer NOT NULL DEFAULT 0,
  created_at  text NOT NULL,
  updated_at  text NOT NULL
);

CREATE TABLE IF NOT EXISTS tracks (
  id          text PRIMARY KEY,
  name        text NOT NULL,
  artist      text NOT NULL DEFAULT '',
  url         text NOT NULL,
  cover       text NOT NULL DEFAULT '',
  sort        integer NOT NULL DEFAULT 0,
  created_at  text NOT NULL,
  updated_at  text NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key         text PRIMARY KEY,
  value       text NOT NULL,
  updated_at  text NOT NULL
);

CREATE INDEX IF NOT EXISTS projects_sort_idx ON projects (sort, created_at);
CREATE INDEX IF NOT EXISTS categories_sort_idx ON categories (sort, created_at);
CREATE INDEX IF NOT EXISTS social_links_sort_idx ON social_links (sort, created_at);
CREATE INDEX IF NOT EXISTS tracks_sort_idx ON tracks (sort, created_at);
