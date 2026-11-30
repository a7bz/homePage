import { i18n } from "../i18n";

/**
 * 展示用文本：英文优先，英文为空时回落到中文。
 *
 * 在 `computed` 或模板里调用会追踪当前 locale，切换语言后自动重新求值。
 * 后台表单请直接使用原始字段，不要经过这个函数。
 */
export function localized(zh: string, en?: string | null): string {
  if (i18n.global.locale.value !== "en") return zh;
  return en && en.trim() ? en : zh;
}
