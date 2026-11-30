/** 全局轻提示（自绘，避免引入 element-plus） */
function toast(html: string, duration = 3000) {
  const el = document.createElement("div");
  el.className = "app-toast";
  el.innerHTML = html;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));
  setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.remove(), 300);
  }, duration);
}

/** 欢迎提示（同 imsyy/home helloInit） */
export function helloInit(t: (k: string) => string) {
  const hour = new Date().getHours();
  let key = "hello.night";
  if (hour < 6) key = "hello.dawn";
  else if (hour < 9) key = "hello.morning";
  else if (hour < 12) key = "hello.forenoon";
  else if (hour < 14) key = "hello.noon";
  else if (hour < 17) key = "hello.afternoon";
  else if (hour < 19) key = "hello.dusk";
  else if (hour < 22) key = "hello.evening";
  toast(`<strong>${t(key)}</strong> ${t("hello.welcome")}`);
}

/** 默哀模式（同 imsyy/home checkDays） */
const anniversaries: Record<string, string> = {
  "4.4": "hello.memorial",
  "5.12": "hello.memorialQuake",
  "7.7": "hello.memorialWar",
  "9.18": "hello.memorialIncident",
  "12.13": "hello.memorialNanjing",
};

export function checkDays() {
  const d = new Date();
  const key = `${d.getMonth() + 1}.${d.getDate()}`;
  const nameKey = anniversaries[key];
  if (!nameKey) return;
  const gray = document.createElement("style");
  gray.innerHTML = "html{filter: grayscale(100%)}";
  document.head.appendChild(gray);
  toast(`<strong>${nameKey}</strong>`, 5000);
}
