import { reactive, computed, watch } from "vue";
import type { Settings, Track } from "@homepage/shared";
import { api } from "./api";
import { resolveMediaUrl } from "./media";
import { i18n } from "../i18n";

const splitList = (value: string | undefined) =>
  (value ?? "")
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);

const envTyping = splitList(import.meta.env.VITE_TYPING);
const envTypingEn = splitList(import.meta.env.VITE_TYPING_EN);

const envTracks: Track[] = (import.meta.env.VITE_MUSIC_TRACKS ?? "")
  .split("|")
  .map((item) => item.trim())
  .filter(Boolean)
  .map((item, i) => {
    const [name, artist, url, cover] = item.split(",").map((s) => s.trim());
    return {
      id: `env-${i}`,
      name,
      artist: artist ?? "",
      url,
      cover: cover ?? "",
      sort: i,
      createdAt: "",
      updatedAt: "",
    };
  })
  .filter((t) => t.name && t.url);

/** 内置资源（public 目录）：站内相对路径，随站点一起部署。 */
export const DEFAULT_AVATAR = "/logo.png";
export const DEFAULT_FAVICON = "/favicon.ico";

/** env 里的空字符串视为「未配置」，回落到内置资源。 */
function envValue(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return resolveMediaUrl(trimmed ? trimmed : fallback);
}

/**
 * 内置中文默认值。env 未配置时使用，同时用于判断中文文案是否仍是默认值。
 */
const builtinZh = {
  siteName: "阿柒主页",
  author: "阿柒",
  description: "一个普通的个人主页",
  location: "北京",
  typing: ["欢迎来到我的主页", "一名热爱折腾的开发者", "保持好奇，持续学习"],
};

/**
 * 与内置中文一一对应的英文默认值。
 *
 * 英文默认值会直接写进 `rawSettings`（后台表单可见），但如果站点主人只改了中文、
 * 英文仍是这套内置值，`applySettings()` 会让英文模式回落到自定义中文，
 * 避免出现「中文改了、英文还是模板文案」的割裂感。
 */
const builtinEn = {
  siteName: "Aqi's Homepage",
  author: "Aqi",
  description: "A personal homepage",
  location: "Beijing",
  typing: ["Welcome to my homepage", "A developer who loves tinkering", "Staying curious, always learning"],
};

/**
 * 内置默认值（env 兜底）。
 *
 * 中英都提供一套可用的默认文案，开箱切换英文不会整站变中文；
 * 想换成自己的英文，在 .env 配置 `VITE_*_EN` 或在后台修改。
 */
export const defaults: Settings = {
  siteName: import.meta.env.VITE_SITE_NAME ?? builtinZh.siteName,
  siteNameEn: import.meta.env.VITE_SITE_NAME_EN ?? builtinEn.siteName,
  author: import.meta.env.VITE_SITE_AUTHOR ?? builtinZh.author,
  authorEn: import.meta.env.VITE_SITE_AUTHOR_EN ?? builtinEn.author,
  description: import.meta.env.VITE_SITE_DESC ?? builtinZh.description,
  descriptionEn: import.meta.env.VITE_SITE_DESC_EN ?? builtinEn.description,
  avatar: envValue(import.meta.env.VITE_AVATAR, DEFAULT_AVATAR),
  cover: import.meta.env.VITE_COVER ?? "",
  favicon: envValue(import.meta.env.VITE_FAVICON, DEFAULT_FAVICON),
  location: import.meta.env.VITE_LOCATION ?? builtinZh.location,
  locationEn: import.meta.env.VITE_LOCATION_EN ?? builtinEn.location,
  latitude: Number(import.meta.env.VITE_LATITUDE ?? "39.9042"),
  longitude: Number(import.meta.env.VITE_LONGITUDE ?? "116.4074"),
  weatherSource: (import.meta.env.VITE_WEATHER_SOURCE as Settings["weatherSource"]) ?? "ip",
  typing: envTyping.length ? envTyping : builtinZh.typing,
  typingEn: envTypingEn.length ? envTypingEn : builtinEn.typing,
  musicEnabled: import.meta.env.VITE_MUSIC_ENABLED !== "false",
  musicAutoplay: import.meta.env.VITE_MUSIC_AUTOPLAY === "true",
  musicVolume: Number(import.meta.env.VITE_MUSIC_VOLUME ?? "0.6"),
  icp: import.meta.env.VITE_ICP ?? "",
  icpUrl: import.meta.env.VITE_ICP_URL ?? "https://beian.miit.gov.cn/",
  police: import.meta.env.VITE_POLICE ?? "",
  policeUrl: import.meta.env.VITE_POLICE_URL ?? "",
  footerText: import.meta.env.VITE_FOOTER_TEXT ?? "",
  footerTextEn: import.meta.env.VITE_FOOTER_TEXT_EN ?? "",
  siteStart: import.meta.env.VITE_SITE_START ?? "",
  githubUsername: import.meta.env.VITE_GITHUB_USERNAME ?? "",
};

/** 原始配置：保留中英两份文本，供后台编辑。 */
export const rawSettings = reactive<Settings>({ ...defaults });

/** 当前语言下的生效值：英文留空时回落到中文。 */
export const settings = reactive<Settings>({ ...defaults });

export const tracks = reactive<Track[]>(envTracks);

function currentLocale(): "zh" | "en" {
  return i18n.global.locale.value === "en" ? "en" : "zh";
}

/**
 * 解析文本：英文优先。
 * - 英文明确留空 → 回落到中文；
 * - 英文仍是内置默认值、但中文已被自定义 → 跟随自定义中文；
 * - 其余情况用英文。
 */
function localized(zh: string, en: string, builtin: string, builtinEn: string): string {
  if (currentLocale() !== "en") return zh;
  if (!en.trim()) return zh;
  if (en === builtinEn && zh !== builtin) return zh;
  return en;
}

/** 数组内容是否完全一致（用于判断打字文案是否仍是内置值）。 */
function sameList(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

/** 按当前语言解析打字文案，规则同 `localized()`。 */
function resolveTyping(): string[] {
  if (currentLocale() !== "en") return rawSettings.typing;
  const en = rawSettings.typingEn;
  if (!en.length) return rawSettings.typing;
  if (sameList(en, builtinEn.typing) && !sameList(rawSettings.typing, builtinZh.typing)) {
    return rawSettings.typing;
  }
  return en;
}

/** 同步浏览器标签页标题与 description，避免永远停留在 index.html 里的中文。 */
function syncDocumentMeta() {
  if (typeof document === "undefined") return;
  document.title = settings.siteName || "Portfolio";
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", settings.description || settings.siteName || "Portfolio");
}

/** 按当前语言把 rawSettings 解析到 settings。 */
export function applySettings() {
  settings.siteName = localized(rawSettings.siteName, rawSettings.siteNameEn, builtinZh.siteName, builtinEn.siteName);
  settings.siteNameEn = rawSettings.siteNameEn;
  settings.author = localized(rawSettings.author, rawSettings.authorEn, builtinZh.author, builtinEn.author);
  settings.authorEn = rawSettings.authorEn;
  settings.description = localized(
    rawSettings.description,
    rawSettings.descriptionEn,
    builtinZh.description,
    builtinEn.description,
  );
  settings.descriptionEn = rawSettings.descriptionEn;
  settings.avatar = rawSettings.avatar;
  settings.cover = rawSettings.cover;
  settings.favicon = rawSettings.favicon;
  settings.location = localized(
    rawSettings.location,
    rawSettings.locationEn,
    builtinZh.location,
    builtinEn.location,
  );
  settings.locationEn = rawSettings.locationEn;
  settings.latitude = rawSettings.latitude;
  settings.longitude = rawSettings.longitude;
  settings.weatherSource = rawSettings.weatherSource;
  settings.typing = resolveTyping();
  settings.typingEn = rawSettings.typingEn;
  settings.musicEnabled = rawSettings.musicEnabled;
  settings.musicAutoplay = rawSettings.musicAutoplay;
  settings.musicVolume = rawSettings.musicVolume;
  settings.icp = rawSettings.icp;
  settings.icpUrl = rawSettings.icpUrl;
  settings.police = rawSettings.police;
  settings.policeUrl = rawSettings.policeUrl;
  settings.footerText = localized(rawSettings.footerText, rawSettings.footerTextEn, "", "");
  settings.footerTextEn = rawSettings.footerTextEn;
  settings.siteStart = rawSettings.siteStart;
  settings.githubUsername = rawSettings.githubUsername;
  syncDocumentMeta();
}

/* 切换语言时重新解析文案。 */
watch(() => i18n.global.locale.value, applySettings);

applySettings();

function pick<T>(value: T | undefined, fallback: T): T {
  return value === undefined || value === null || value === "" ? fallback : value;
}

/**
 * 读取设置，失败时重试。
 *
 * `loadSettings()` 只在启动时跑一次；一旦失败整站会回退到默认值（包括
 * githubUsername，热力图会直接显示「未配置」）。所以这里自己重试几次，
 * 而不是把偶发的网络抖动放大成「整场会话没有数据」。
 */
const SETTINGS_ATTEMPTS = 3;
const SETTINGS_RETRY_DELAY = 800;

async function fetchSettingsWithRetry() {
  let lastError: unknown;
  for (let attempt = 0; attempt < SETTINGS_ATTEMPTS; attempt += 1) {
    try {
      return await api.getSettings();
    } catch (err) {
      lastError = err;
      if (attempt < SETTINGS_ATTEMPTS - 1) {
        await new Promise((resolve) => setTimeout(resolve, SETTINGS_RETRY_DELAY * (attempt + 1)));
      }
    }
  }
  throw lastError;
}

export async function loadSettings() {
  try {
    const remote = await fetchSettingsWithRetry();
    rawSettings.siteName = pick(remote.siteName, defaults.siteName);
    rawSettings.siteNameEn = pick(remote.siteNameEn, defaults.siteNameEn);
    rawSettings.author = pick(remote.author, defaults.author);
    rawSettings.authorEn = pick(remote.authorEn, defaults.authorEn);
    rawSettings.description = pick(remote.description, defaults.description);
    rawSettings.descriptionEn = pick(remote.descriptionEn, defaults.descriptionEn);
    rawSettings.avatar = resolveMediaUrl(pick(remote.avatar, defaults.avatar));
    rawSettings.cover = resolveMediaUrl(pick(remote.cover, defaults.cover));
    rawSettings.favicon = resolveMediaUrl(pick(remote.favicon, defaults.favicon));
    rawSettings.location = pick(remote.location, defaults.location);
    rawSettings.locationEn = pick(remote.locationEn, defaults.locationEn);
    rawSettings.latitude = remote.latitude ?? defaults.latitude;
    rawSettings.longitude = remote.longitude ?? defaults.longitude;
    rawSettings.weatherSource = remote.weatherSource ?? defaults.weatherSource;
    rawSettings.typing = remote.typing?.length ? remote.typing : defaults.typing;
    rawSettings.typingEn = remote.typingEn?.length ? remote.typingEn : defaults.typingEn;
    rawSettings.musicEnabled = remote.musicEnabled ?? defaults.musicEnabled;
    rawSettings.musicAutoplay = remote.musicAutoplay ?? defaults.musicAutoplay;
    rawSettings.musicVolume = remote.musicVolume ?? defaults.musicVolume;
    rawSettings.icp = pick(remote.icp, defaults.icp);
    rawSettings.icpUrl = pick(remote.icpUrl, defaults.icpUrl);
    rawSettings.police = pick(remote.police, defaults.police);
    rawSettings.policeUrl = pick(remote.policeUrl, defaults.policeUrl);
    rawSettings.footerText = pick(remote.footerText, defaults.footerText);
    rawSettings.footerTextEn = pick(remote.footerTextEn, defaults.footerTextEn);
    rawSettings.siteStart = pick(remote.siteStart, defaults.siteStart);
    rawSettings.githubUsername = pick(remote.githubUsername, defaults.githubUsername);
  } catch {
    Object.assign(rawSettings, defaults);
  }
  applySettings();
}

export async function loadTracks() {
  try {
    const remote = await api.listTracks();
    if (remote.length) {
      tracks.splice(0, tracks.length, ...remote);
    }
  } catch {
    /* keep env tracks */
  }
}

export const typingPhrases = computed(() => settings.typing);
