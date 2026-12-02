import { computed, onMounted, onUnmounted, ref } from "vue";
import { i18n } from "../i18n";

/* Intl.DateTimeFormat 构造很贵，按时区/语言缓存一份复用 */
let dateFormatter: Intl.DateTimeFormat | null = null;
let dateFormatterLocale = "";

function formatDate(d: Date): string {
  const locale = i18n.global.locale.value === "zh" ? "zh-CN" : "en-US";
  if (!dateFormatter || dateFormatterLocale !== locale) {
    dateFormatter = new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    });
    dateFormatterLocale = locale;
  }
  return dateFormatter.format(d);
}

export function useClock() {
  const now = ref(new Date());
  let timer: ReturnType<typeof setInterval> | undefined;

  onMounted(() => {
    now.value = new Date();
    timer = setInterval(() => (now.value = new Date()), 1000);
  });
  onUnmounted(() => clearInterval(timer));

  const pad = (n: number) => String(n).padStart(2, "0");

  const time = computed(
    () => `${pad(now.value.getHours())}:${pad(now.value.getMinutes())}:${pad(now.value.getSeconds())}`,
  );

  const date = computed(() => formatDate(now.value));

  const dayProgress = computed(() => {
    const d = now.value;
    const seconds = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
    return (seconds / 86400) * 100;
  });

  const yearProgress = computed(() => {
    const d = now.value;
    const start = new Date(d.getFullYear(), 0, 1).getTime();
    const end = new Date(d.getFullYear() + 1, 0, 1).getTime();
    return ((d.getTime() - start) / (end - start)) * 100;
  });

  return { now, time, date, dayProgress, yearProgress };
}
