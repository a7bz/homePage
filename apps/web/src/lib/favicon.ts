import { watch } from "vue";
import { settings, DEFAULT_FAVICON } from "./settings";
import { resolveMediaUrl } from "./media";

function ensureLink(): HTMLLinkElement {
  let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  if (!link.dataset.fallbackBound) {
    link.dataset.fallbackBound = "1";
    // 内置图标加载失败时退回首字母 SVG，避免出现破图
    link.addEventListener("error", () => {
      const fallback = generateDefaultFavicon(settings.author || settings.siteName || "Home");
      if (link.href !== fallback) link.href = fallback;
    });
  }
  return link;
}

function hashHue(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
  return h;
}

export function generateDefaultFavicon(name: string): string {
  const initial = (name.trim().slice(0, 1) || "A").toUpperCase();
  const hue = hashHue(name || "home");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="hsl(${hue} 70% 62%)"/>
      <stop offset="100%" stop-color="hsl(${(hue + 40) % 360} 70% 48%)"/>
    </linearGradient>
  </defs>
  <circle cx="32" cy="32" r="32" fill="url(#g)"/>
  <text x="32" y="33" text-anchor="middle" dominant-baseline="central"
    font-family="Pacifico, Segoe UI, sans-serif" font-size="34"
    fill="#ffffff">${initial}</text>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function applyFavicon() {
  const link = ensureLink();
  link.href = resolveMediaUrl(settings.favicon) || DEFAULT_FAVICON;
}

export function watchFavicon() {
  applyFavicon();
  watch(() => settings.favicon.trim(), applyFavicon);
}
