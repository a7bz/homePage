-- Migration 0000: initial schema
CREATE TABLE IF NOT EXISTS `categories` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `name_en` text DEFAULT '' NOT NULL,
  `icon` text DEFAULT 'link' NOT NULL,
  `sort` integer DEFAULT 0 NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `projects` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `name_en` text DEFAULT '' NOT NULL,
  `description` text DEFAULT '' NOT NULL,
  `description_en` text DEFAULT '' NOT NULL,
  `url` text NOT NULL,
  `repo` text,
  `icon` text DEFAULT '' NOT NULL,
  `tags` text DEFAULT '[]' NOT NULL,
  `featured` integer DEFAULT false NOT NULL,
  `category_id` text,
  `sort` integer DEFAULT 0 NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `social_links` (
  `id` text PRIMARY KEY NOT NULL,
  `label` text NOT NULL,
  `label_en` text DEFAULT '' NOT NULL,
  `url` text NOT NULL,
  `icon` text DEFAULT 'link' NOT NULL,
  `sort` integer DEFAULT 0 NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `tracks` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `artist` text DEFAULT '' NOT NULL,
  `url` text NOT NULL,
  `cover` text DEFAULT '' NOT NULL,
  `sort` integer DEFAULT 0 NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);

CREATE TABLE IF NOT EXISTS `settings` (
  `key` text PRIMARY KEY NOT NULL,
  `value` text NOT NULL,
  `updated_at` text NOT NULL
);
