/** 站内资源地址解析：统一把「相对路径」转成站点根路径。 */

const ABSOLUTE = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

/**
 * 把用户填写的图片 / 图标地址规范化：
 * - 空值原样返回（由调用方决定默认值）
 * - 绝对地址（http(s):、data:、blob:、//）原样返回
 * - 其它一律当作站点内相对路径，补上前导 `/`
 *   （history 路由下 `/admin` 页面用 `logo.png` 会 404，必须补斜杠）
 */
export function resolveMediaUrl(url: string | undefined | null): string {
  const value = (url ?? "").trim();
  if (!value) return "";
  if (ABSOLUTE.test(value)) return value;
  return value.startsWith("/") ? value : `/${value}`;
}

/** 站点图标地址 */
export function faviconFor(url: string): string {
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
  } catch {
    return "";
  }
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
