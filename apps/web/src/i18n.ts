import { createI18n } from "vue-i18n";
import zh from "./locales/zh";
import en from "./locales/en";

export type Locale = "zh" | "en";

const STORAGE_KEY = "locale";

function detectLocale(): Locale {
  if (typeof localStorage !== "undefined") {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "zh" || saved === "en") return saved;
  }
  if (typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("zh")) {
    return "zh";
  }
  return "en";
}

export const i18n = createI18n({
  legacy: false,
  locale: detectLocale(),
  fallbackLocale: "en",
  messages: { zh, en },
});

if (typeof document !== "undefined") {
  document.documentElement.setAttribute("lang", i18n.global.locale.value === "zh" ? "zh-CN" : "en");
}

export const availableLocales: { value: Locale; label: string }[] = [
  { value: "zh", label: "中文" },
  { value: "en", label: "EN" },
];

export function setLocale(locale: Locale) {
  i18n.global.locale.value = locale;
  localStorage.setItem(STORAGE_KEY, locale);
  document.documentElement.setAttribute("lang", locale === "zh" ? "zh-CN" : "en");
}
