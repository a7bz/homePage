import { z } from "zod";

export const projectSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(80),
  nameEn: z.string().max(80).default(""),
  description: z.string().max(280).default(""),
  descriptionEn: z.string().max(280).default(""),
  url: z.string().url(),
  repo: z.union([z.string().url(), z.literal(""), z.null()]).optional(),
  icon: z.string().max(200).default(""),
  tags: z.array(z.string().max(24)).max(8).default([]),
  featured: z.boolean().default(false),
  categoryId: z.string().nullable().default(null),
  sort: z.number().int().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const categorySchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(40),
  nameEn: z.string().max(40).default(""),
  icon: z.string().max(40).default("link"),
  sort: z.number().int().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const socialLinkSchema = z.object({
  id: z.string(),
  label: z.string().min(1).max(40),
  labelEn: z.string().max(40).default(""),
  url: z.string().url(),
  icon: z.string().max(40).default("link"),
  sort: z.number().int().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const projectInputSchema = projectSchema
  .omit({ id: true, createdAt: true, updatedAt: true })
  .partial({ description: true, tags: true, featured: true, sort: true, icon: true, categoryId: true });

export const categoryInputSchema = categorySchema
  .omit({ id: true, createdAt: true, updatedAt: true })
  .partial({ icon: true, sort: true });

export const socialLinkInputSchema = socialLinkSchema
  .omit({ id: true, createdAt: true, updatedAt: true })
  .partial({ icon: true, sort: true });

export const loginSchema = z.object({
  password: z.string().min(1),
});

export const reorderSchema = z.object({
  ids: z.array(z.string()).min(1),
});

export const trackSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(120),
  artist: z.string().max(120).default(""),
  url: z.string().url(),
  cover: z.string().url().optional().or(z.literal("")),
  sort: z.number().int().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const trackInputSchema = trackSchema
  .omit({ id: true, createdAt: true, updatedAt: true })
  .partial({ artist: true, cover: true, sort: true });

/**
 * 站点设置。
 *
 * 文本类字段（站名 / 作者 / 描述 / 城市 / 页脚 / 打字文案）各有一个 `*En` 英文版本，
 * 不带后缀的字段是中文（也是默认兜底）。英文留空时前端回落到中文，因此旧数据无需迁移。
 */
export const settingsSchema = z.object({
  siteName: z.string().max(80).default(""),
  siteNameEn: z.string().max(80).default(""),
  author: z.string().max(80).default(""),
  authorEn: z.string().max(80).default(""),
  description: z.string().max(280).default(""),
  descriptionEn: z.string().max(280).default(""),
  avatar: z.string().max(500).default(""),
  cover: z.string().max(500).default(""),
  favicon: z.string().max(500).default(""),
  location: z.string().max(80).default(""),
  locationEn: z.string().max(80).default(""),
  latitude: z.number().default(39.9042),
  longitude: z.number().default(116.4074),
  weatherSource: z.enum(["browser", "ip", "config"]).default("ip"),
  typing: z.array(z.string().max(120)).max(10).default([]),
  typingEn: z.array(z.string().max(120)).max(10).default([]),
  musicEnabled: z.boolean().default(true),
  musicAutoplay: z.boolean().default(false),
  musicVolume: z.number().min(0).max(1).default(0.6),
  icp: z.string().max(80).default(""),
  icpUrl: z.string().max(300).default(""),
  police: z.string().max(80).default(""),
  policeUrl: z.string().max(300).default(""),
  footerText: z.string().max(160).default(""),
  footerTextEn: z.string().max(160).default(""),
  siteStart: z.string().max(40).default(""),
  githubUsername: z.string().max(60).default(""),
});

export const settingsInputSchema = settingsSchema.partial();

export type Project = z.infer<typeof projectSchema>;
export type Category = z.infer<typeof categorySchema>;
export type SocialLink = z.infer<typeof socialLinkSchema>;
export type Track = z.infer<typeof trackSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type ProjectInput = z.infer<typeof projectInputSchema>;
export type CategoryInput = z.infer<typeof categoryInputSchema>;
export type SocialLinkInput = z.infer<typeof socialLinkInputSchema>;
export type TrackInput = z.infer<typeof trackInputSchema>;
export type SettingsInput = z.infer<typeof settingsInputSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ReorderInput = z.infer<typeof reorderSchema>;
