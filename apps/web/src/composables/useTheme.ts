import { ref, watchEffect } from "vue";

export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";

function detect(): Theme {
  if (typeof localStorage !== "undefined") {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  }
  if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: light)").matches) {
    return "light";
  }
  return "dark";
}

export const theme = ref<Theme>(detect());

watchEffect(() => {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("light", theme.value === "light");
  document.documentElement.dataset.theme = theme.value;
  localStorage.setItem(STORAGE_KEY, theme.value);
});

export function toggleTheme() {
  theme.value = theme.value === "dark" ? "light" : "dark";
}
