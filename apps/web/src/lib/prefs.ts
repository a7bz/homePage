import { reactive, watch } from "vue";

/**
 * 访客本地偏好（同 imsyy/home 的 store 持久化部分）。
 * 仅存浏览器 localStorage，不影响后台站点设置。
 */

export type CoverType = "0" | "1" | "2" | "3";
export type LoopMode = "all" | "one" | "none";
export type PlayOrder = "list" | "random";

/**
 * 界面风格：
 * - neon     霓虹玻璃（工作区默认）
 * - classic  原版壁纸布局
 * - minimal  极简留白
 * - terminal 终端绿磷
 * - sunset   暖阳渐变
 */
export const uiStyleIds = ["neon", "classic", "minimal", "terminal", "sunset"] as const;

export type UiStyle = (typeof uiStyleIds)[number];

export function isUiStyle(value: unknown): value is UiStyle {
  return typeof value === "string" && (uiStyleIds as readonly string[]).includes(value);
}

export type Prefs = {
  /** 界面风格 */
  uiStyle: UiStyle;
  /** 壁纸类型：0 默认 / 1 每日一图 / 2 随机风景 / 3 随机动漫 */
  coverType: CoverType;
  /** 建站日期显示（保留字段） */
  siteStartShow: boolean;
  /** 底栏背景模糊 */
  footerBlur: boolean;
  /** 播放器自动播放 */
  playerAutoplay: boolean;
  /** 随机播放 */
  playerOrder: PlayOrder;
  /** 循环模式 */
  playerLoop: LoopMode;
};

const STORAGE_KEY = "prefs";

const defaults: Prefs = {
  uiStyle: "neon",
  coverType: "0",
  siteStartShow: true,
  footerBlur: true,
  playerAutoplay: false,
  playerOrder: "list",
  playerLoop: "all",
};

function load(): Prefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Prefs>;
      return {
        ...defaults,
        ...parsed,
        /* 旧版本 / 手改 localStorage 可能留下未知风格，回落到默认值 */
        uiStyle: isUiStyle(parsed.uiStyle) ? parsed.uiStyle : defaults.uiStyle,
      };
    }
  } catch {
    /* ignore */
  }
  return { ...defaults };
}

export const prefs = reactive<Prefs>(load());

watch(
  prefs,
  () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* ignore */
    }
  },
  { deep: true },
);

/** 壁纸地址解析 */
export function coverUrl(type: CoverType): string | null {
  switch (type) {
    case "1":
      return "https://api.dujin.org/bing/1920.php";
    case "2":
      return "https://api.vvhan.com/api/wallpaper/views";
    case "3":
      return "https://api.vvhan.com/api/wallpaper/acg";
    default:
      return null; // 默认渐变/后台配置壁纸
  }
}
