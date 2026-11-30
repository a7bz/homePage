import { watchEffect } from "vue";
import { isUiStyle, prefs, type UiStyle } from "./prefs";

/**
 * 可选界面风格。
 *
 * 每种风格都有**独立的布局组件**（`views/Home<Style>.vue`），
 * `style.css` 末尾的 `[data-ui]` 皮肤块只负责配色与全局外观微调。
 */
export type UiStyleMeta = {
  id: UiStyle;
  /** 名称文案 key */
  labelKey: string;
  /** 描述文案 key */
  descKey: string;
  /** 选择器里的预览色板 */
  swatch: string;
};

export const uiStyles: UiStyleMeta[] = [
  {
    id: "neon",
    labelKey: "uiStyle.neon",
    descKey: "uiStyle.neonDesc",
    swatch: "linear-gradient(135deg, #22d3ee 0%, #a78bfa 55%, #f472b6 100%)",
  },
  {
    id: "classic",
    labelKey: "uiStyle.classic",
    descKey: "uiStyle.classicDesc",
    swatch: "linear-gradient(135deg, #0f172a 0%, #475569 55%, #cbd5e1 100%)",
  },
  {
    id: "minimal",
    labelKey: "uiStyle.minimal",
    descKey: "uiStyle.minimalDesc",
    swatch: "linear-gradient(135deg, #ffffff 0%, #dbe3f5 55%, #2554eb 100%)",
  },
  {
    id: "terminal",
    labelKey: "uiStyle.terminal",
    descKey: "uiStyle.terminalDesc",
    swatch: "linear-gradient(135deg, #04120a 0%, #16a34a 60%, #a3e635 100%)",
  },
  {
    id: "sunset",
    labelKey: "uiStyle.sunset",
    descKey: "uiStyle.sunsetDesc",
    swatch: "linear-gradient(135deg, #fff7ec 0%, #e2a15e 55%, #b4430f 100%)",
  },
];

/** 把当前风格写到 <html data-ui="...">，CSS 通过该属性切换皮肤。 */
export function applyUiStyle() {
  watchEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.ui = isUiStyle(prefs.uiStyle) ? prefs.uiStyle : "neon";
  });
}
