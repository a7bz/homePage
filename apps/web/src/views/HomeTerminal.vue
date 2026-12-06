<script setup lang="ts">
/**
 * 展示页（Terminal）——命令行交互布局。
 *
 * 与其它风格的差异在于**交互方式**而不只是配色：
 * - 主体是一个终端窗口，所有信息通过「命令」获取；
 * - 右侧是常驻的系统信息面板（neofetch / 时光胶囊 / 贡献图）；
 * - 支持键盘输入命令（help / ls / cat 1 / neofetch / uptime / contrib / fortune / social / theme / style / clear）。
 */
import { computed, nextTick, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { settings } from "../lib/settings";
import { useSiteData } from "../composables/useSiteData";
import { useHitokoto } from "../composables/useHitokoto";
import { useTimeCapsule, capsuleNameKey, capsuleUnitKey } from "../composables/useTimeCapsule";
import { useWeather } from "../composables/useWeather";
import { useGithubContributions } from "../composables/useGithubContributions";
import { useClock } from "../composables/useClock";
import { toggleTheme, theme } from "../composables/useTheme";
import { setLocale } from "../i18n";
import GuestSettingsDrawer from "../components/home/GuestSettingsDrawer.vue";
import DataErrorNotice from "../components/home/DataErrorNotice.vue";
import MusicPlayer from "../components/MusicPlayer.vue";
import AppIcon from "../components/AppIcon.vue";

const { t } = useI18n();

const { projects, categories, socials, grouped, error: sitesError, refetch: refetchSites } = useSiteData();
const { text: quoteText, from: quoteFrom, refresh: refreshQuote } = useHitokoto();
const { items: capsuleItems } = useTimeCapsule();
const { weather, city, loading: weatherLoading, refresh: refreshWeather } = useWeather();
const {
  weeks: ghWeeks,
  stats: ghStats,
  loading: ghLoading,
  error: ghError,
  loaded: ghLoaded,
  load: loadGh,
} = useGithubContributions(() => settings.githubUsername);
const { time, date } = useClock();

const settingsOpen = ref(false);

/* ------------------------------------------------------------------
 * 终端输出
 * ---------------------------------------------------------------- */
type LineKind = "cmd" | "out" | "err" | "dim";

type LineItem = {
  label: string;
  href?: string;
  action?: () => void;
};

type Line = {
  id: number;
  kind: LineKind;
  text: string;
  items?: LineItem[];
};

let seq = 0;
const lines = ref<Line[]>([]);
const draft = ref("");
const logEl = ref<HTMLElement | null>(null);
const inputEl = ref<HTMLInputElement | null>(null);

function push(kind: LineKind, text: string, items?: LineItem[]) {
  lines.value.push({ id: ++seq, kind, text, items });
}

async function scrollToEnd() {
  await nextTick();
  const el = logEl.value;
  if (el) el.scrollTop = el.scrollHeight;
}

/** 建站天数 */
const siteDays = computed(() => {
  const raw = settings.siteStart?.trim();
  if (!raw) return null;
  const start = new Date(raw);
  if (Number.isNaN(start.getTime())) return null;
  const diff = Date.now() - start.getTime();
  return diff < 0 ? null : Math.floor(diff / 86400000);
});

/** 贡献图最近 26 周（终端里只画一小条） */
const heatWeeks = computed(() => ghWeeks.value.slice(-26));

/** 分类名 → 索引，便于 `cat` 显示 */
const categoryName = computed(() => {
  const map: Record<string, string> = {};
  for (const c of categories.value) map[c.id] = c.name;
  return map;
});

const flatProjects = computed(() => grouped.value.flatMap((g) => g.items));

const quickCommands = computed(() => [
  "help",
  "ls",
  "neofetch",
  "uptime",
  "contrib",
  "fortune",
  "social",
  "theme",
  "clear",
]);

/* ------------------------------------------------------------------
 * 命令实现
 * ---------------------------------------------------------------- */
function cmdHelp() {
  push("dim", t("terminal.help"));
  const rows: [string, string][] = [
    ["help", t("terminal.cmdHelp")],
    ["ls", t("terminal.cmdLs")],
    ["cat <n>", t("terminal.cmdCat")],
    ["open <n>", t("terminal.cmdOpen")],
    ["neofetch", t("terminal.cmdNeofetch")],
    ["uptime", t("terminal.cmdUptime")],
    ["contrib", t("terminal.cmdContrib")],
    ["fortune", t("terminal.cmdFortune")],
    ["weather", t("terminal.cmdWeather")],
    ["social", t("terminal.cmdSocial")],
    ["date", t("terminal.cmdDate")],
    ["lang <zh|en>", t("terminal.cmdLang")],
    ["theme", t("terminal.cmdTheme")],
    ["style", t("terminal.cmdStyle")],
    ["clear", t("terminal.cmdClear")],
  ];
  for (const [cmd, desc] of rows) push("out", `${cmd.padEnd(14)}${desc}`);
}

function cmdLs() {
  const list = flatProjects.value;
  if (!list.length) {
    push("dim", t("terminal.noProject"));
    return;
  }
  push("dim", t("terminal.lsHeader"));
  const items = list.map((p, i) => ({
    label: `${String(i + 1).padStart(2, "0")}  ${p.name.padEnd(18)} ${(p.categoryId ? (categoryName.value[p.categoryId] ?? "-") : "-").padEnd(10)} ${p.url}`,
    href: p.url,
  }));
  push("out", "", items);
}

function findProject(index: number) {
  return flatProjects.value[index - 1] ?? null;
}

function cmdCat(index: number) {
  const p = findProject(index);
  if (!p) {
    push("err", t("terminal.notFound", { index }));
    return;
  }
  push("out", `${p.name}`);
  push("dim", `  url      ${p.url}`);
  if (p.repo) push("dim", `  repo     ${p.repo}`);
  push("dim", `  category ${p.categoryId ? (categoryName.value[p.categoryId] ?? "-") : "-"}`);
  if (p.tags.length) push("dim", `  tags     ${p.tags.join(", ")}`);
  if (p.featured) push("dim", `  ${t("projects.featured")}`);
  if (p.description) push("out", `  ${p.description}`);
}

function cmdOpen(index: number) {
  const p = findProject(index);
  if (!p) {
    push("err", t("terminal.notFound", { index }));
    return;
  }
  push("out", t("terminal.opening", { name: p.name }));
  window.open(p.url, "_blank", "noopener");
}

function cmdNeofetch() {
  const bar = "─".repeat(28);
  push("out", `┌${bar}`);
  push("out", `│  user      ${settings.author || "-"}`);
  push("out", `│  site      ${settings.siteName || "-"}`);
  push("out", `│  location  ${settings.location || "-"}`);
  push("out", `│  time      ${date.value}`);
  push("out", `│  uptime    ${siteDays.value === null ? t("status.ageEmpty") : `${siteDays.value} ${t("status.days")}`}`);
  push("out", `│  projects  ${projects.value.length} / ${categories.value.length} ${t("projects.unit")}`);
  push("out", `└${bar}`);
}

function cmdUptime() {
  for (const item of capsuleItems.value) {
    push(
      "out",
      `${(t(capsuleNameKey[item.tag]) ?? item.tag).padEnd(6)} ${item.percentage.padStart(6)}%  ${t("capsule.passed")} ${item.passed}${t(capsuleUnitKey[item.unit] ?? "time.days")}`,
    );
  }
}

async function cmdContrib() {
  const name = settings.githubUsername.trim();
  if (!name) {
    push("err", t("github.empty"));
    return;
  }
  push("dim", t("github.loading"));
  await loadGh();
  if (ghError.value) {
    push("err", t("github.error"));
    return;
  }
  if (!ghLoaded.value) {
    push("err", t("github.error"));
    return;
  }
  push("out", `@${name}`);
  push(
    "out",
    `  ${t("github.total")} ${ghStats.value.total}  ·  ${t("github.activeDays")} ${ghStats.value.activeDays}  ·  ${t("github.maxDay")} ${ghStats.value.maxDay}  ·  ${t("github.rate")} ${ghStats.value.rate}%`,
  );
}

async function cmdFortune() {
  push("dim", t("hitokoto.loading"));
  await refreshQuote();
  push("out", `“${quoteText.value}”`);
  if (quoteFrom.value) push("dim", `  — ${quoteFrom.value}`);
}

async function cmdWeather() {
  push("dim", t("weather.loading"));
  await refreshWeather();
  if (weather.value) {
    push("out", `${weather.value.temp}°C  ${t(weather.value.labelKey)}  ${city.value}`);
  } else {
    push("err", t("weather.error"));
  }
}

function cmdSocial() {
  if (!socials.value.length) {
    push("dim", t("terminal.noSocial"));
    return;
  }
  push("dim", t("social.defaultTip"));
  push(
    "out",
    "",
    socials.value.map((s) => ({ label: `${s.label.padEnd(14)} ${s.url}`, href: s.url })),
  );
}

function cmdDate() {
  push("out", `${date.value}  ${time.value}`);
}

function cmdLang(value: string) {
  if (value === "zh" || value === "en") {
    setLocale(value);
    push("out", t("terminal.langSet", { lang: value }));
  } else {
    push("err", t("terminal.langUsage"));
  }
}

function cmdTheme() {
  toggleTheme();
  push("out", t("terminal.themeSet", { theme: theme.value }));
}

function cmdStyle() {
  settingsOpen.value = true;
  push("dim", t("terminal.styleOpened"));
}

/** 命令分发 */
function run(raw: string) {
  const input = raw.trim();
  push("cmd", input);

  if (!input) {
    void scrollToEnd();
    return;
  }

  const [name, ...rest] = input.split(/\s+/);
  const arg = rest[0] ?? "";

  switch (name.toLowerCase()) {
    case "help":
    case "?":
      cmdHelp();
      break;
    case "ls":
    case "projects":
      cmdLs();
      break;
    case "cat":
      cmdCat(Number.parseInt(arg, 10) || 0);
      break;
    case "open":
      cmdOpen(Number.parseInt(arg, 10) || 0);
      break;
    case "neofetch":
    case "info":
      cmdNeofetch();
      break;
    case "uptime":
    case "capsule":
      cmdUptime();
      break;
    case "contrib":
    case "github":
      void cmdContrib();
      break;
    case "fortune":
    case "quote":
      void cmdFortune();
      break;
    case "weather":
      void cmdWeather();
      break;
    case "social":
    case "links":
      cmdSocial();
      break;
    case "date":
    case "time":
      cmdDate();
      break;
    case "lang":
      cmdLang(arg);
      break;
    case "theme":
      cmdTheme();
      break;
    case "style":
    case "settings":
      cmdStyle();
      break;
    case "clear":
      lines.value = [];
      break;
    default:
      push("err", t("terminal.unknown", { cmd: name }));
      push("dim", t("terminal.tryHelp"));
  }

  void scrollToEnd();
}

function submit() {
  const value = draft.value;
  draft.value = "";
  run(value);
}

onMounted(() => {
  push("dim", t("terminal.welcome"));
  push("dim", t("terminal.hint"));
  push("out", "");
  void scrollToEnd();
});
</script>

<template>
  <div class="term-shell">
    <div class="term-layout">
      <!-- 终端窗口 -->
      <section class="term-window" aria-label="terminal">
        <header class="term-bar">
          <span class="dots" aria-hidden="true"><i /><i /><i /></span>
          <span class="term-title h-mono">visitor@homepage — zsh</span>
          <span class="term-clock h-mono">{{ time }}</span>
          <!-- 手机端信息面板在终端下方，这里提供常驻入口，避免必须滑到底才能换风格 -->
          <button
            type="button"
            class="term-settings h-mono"
            :aria-label="t('settings.title')"
            :title="t('settings.title')"
            @click="settingsOpen = true"
          >
            <AppIcon name="settings" class="term-settings-ic" />
          </button>
        </header>

        <div v-if="sitesError && !projects.length" class="term-alert">
          <DataErrorNotice :retry="refetchSites" />
        </div>

        <div ref="logEl" class="term-body" @click="inputEl?.focus()">
          <div v-for="line in lines" :key="line.id" class="line" :class="`k-${line.kind}`">
            <span v-if="line.kind === 'cmd'" class="prompt h-mono">$</span>
            <span class="txt h-mono">{{ line.text }}</span>
            <ul v-if="line.items?.length" class="line-items h-mono">
              <li v-for="(item, i) in line.items" :key="i">
                <a v-if="item.href" :href="item.href" target="_blank" rel="noopener">{{ item.label }}</a>
                <button v-else type="button" @click.stop="item.action?.()">{{ item.label }}</button>
              </li>
            </ul>
          </div>

          <div class="cmd-row">
            <span class="prompt h-mono">$</span>
            <input
              ref="inputEl"
              v-model="draft"
              class="cmd-input h-mono"
              type="text"
              autocomplete="off"
              spellcheck="false"
              :placeholder="t('terminal.placeholder')"
              :aria-label="t('terminal.inputLabel')"
              @keydown.enter.prevent="submit"
            />
          </div>
        </div>

        <footer class="term-foot">
          <span class="foot-label h-mono">{{ t("terminal.commands") }}</span>
          <div class="chips">
            <button
              v-for="cmd in quickCommands"
              :key="cmd"
              type="button"
              class="chip h-mono"
              @click="run(cmd)"
            >
              {{ cmd }}
            </button>
          </div>
        </footer>
      </section>

      <!-- 常驻信息面板 -->
      <aside class="side">
        <section class="panel h-panel">
          <span class="h-glare" />
          <h2 class="panel-title h-mono">{{ t("terminal.panelInfo") }}</h2>
          <dl class="info">
            <div><dt>{{ t("terminal.infoUser") }}</dt><dd>{{ settings.author || "-" }}</dd></div>
            <div><dt>{{ t("terminal.infoSite") }}</dt><dd>{{ settings.siteName || "-" }}</dd></div>
            <div><dt>{{ t("terminal.infoWhere") }}</dt><dd>{{ settings.location || "-" }}</dd></div>
            <div>
              <dt>{{ t("terminal.infoWeather") }}</dt>
              <dd>
                <template v-if="weatherLoading">{{ t("weather.loading") }}</template>
                <template v-else-if="weather">{{ weather.temp }}°C · {{ t(weather.labelKey) }}</template>
                <template v-else>{{ t("weather.error") }}</template>
              </dd>
            </div>
            <div>
              <dt>{{ t("terminal.infoUptime") }}</dt>
              <dd>
                {{ siteDays === null ? t("status.ageEmpty") : `${siteDays} ${t("status.days")}` }}
              </dd>
            </div>
          </dl>
        </section>

        <section class="panel h-panel">
          <span class="h-glare" />
          <h2 class="panel-title h-mono">{{ t("capsule.title") }}</h2>
          <div class="bars">
            <div v-for="item in capsuleItems" :key="item.tag" class="bar-row">
              <span class="bar-label h-mono">{{ t(capsuleNameKey[item.tag]) }}</span>
              <span class="bar-track"><i :style="{ width: `${item.percentage}%` }" /></span>
              <span class="bar-val h-mono">{{ item.percentage }}%</span>
            </div>
          </div>
        </section>

        <section v-if="settings.githubUsername.trim()" class="panel h-panel">
          <span class="h-glare" />
          <h2 class="panel-title h-mono">{{ t("github.title") }}</h2>
          <p v-if="ghLoading" class="panel-note h-mono">{{ t("github.loading") }}</p>
          <p v-else-if="ghError && !ghLoaded" class="panel-note h-mono">{{ t("github.error") }}</p>
          <template v-else-if="ghLoaded">
            <div class="heat h-mono" role="img" :aria-label="t('github.title')">
              <template v-for="(week, wi) in heatWeeks" :key="wi">
                <i
                  v-for="day in week"
                  :key="day.date"
                  :class="`lv-${day.level}`"
                  :title="`${day.date} · ${t('github.count', { count: day.count })}`"
                />
              </template>
            </div>
            <p class="panel-note h-mono">
              {{ t("github.total") }} {{ ghStats.total }} · {{ t("github.activeDays") }} {{ ghStats.activeDays }}
            </p>
          </template>
        </section>

        <section class="panel h-panel">
          <span class="h-glare" />
          <h2 class="panel-title h-mono">{{ t("terminal.panelLinks") }}</h2>
          <div class="links">
            <a
              v-for="s in socials"
              :key="s.id"
              class="link"
              :href="s.url"
              target="_blank"
              rel="noopener"
            >
              <AppIcon :name="s.icon" class="link-ic" />
              <span>{{ s.label }}</span>
            </a>
            <button type="button" class="link" @click="settingsOpen = true">
              <AppIcon name="settings" class="link-ic" />
              <span>{{ t("settings.title") }}</span>
            </button>
          </div>
        </section>
      </aside>
    </div>

    <MusicPlayer />
    <GuestSettingsDrawer :show="settingsOpen" @close="settingsOpen = false" />
  </div>
</template>

<style scoped>
.term-shell {
  min-height: 100svh;
  padding: clamp(1rem, 2.5vw, 2rem);
  background: var(--h-backdrop);
  color: var(--h-text-1);
}

.term-layout {
  width: min(80rem, 100%);
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 20rem;
  gap: 1rem;
  align-items: start;
}

/* ---------- 终端窗口 ---------- */
.term-window {
  display: flex;
  flex-direction: column;
  min-height: min(40rem, calc(100svh - 4rem));
  border-radius: var(--h-radius);
  border: 1px solid var(--h-border);
  background: color-mix(in oklab, var(--h-surface) 82%, transparent);
  box-shadow: var(--h-shadow);
  overflow: hidden;
}

.term-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 0.9rem;
  border-bottom: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
}

.dots {
  display: inline-flex;
  gap: 0.35rem;
}

.dots i {
  width: 0.65rem;
  height: 0.65rem;
  border-radius: 50%;
  background: var(--h-border-strong);
}

.term-title {
  flex: 1;
  min-width: 0;
  font-size: 0.72rem;
  color: var(--h-text-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.term-clock {
  font-size: 0.72rem;
  color: rgb(var(--h-cyan));
}

/* 桌面端设置入口在右侧面板里，标题栏按钮只在窄屏出现 */
.term-settings {
  display: none;
  place-items: center;
  width: 1.9rem;
  height: 1.9rem;
  flex-shrink: 0;
  padding: 0;
  border: 1px solid var(--h-border);
  border-radius: 0.5rem;
  background: transparent;
  color: var(--h-text-2);
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.term-settings:hover {
  color: rgb(var(--h-cyan));
  border-color: rgb(var(--h-cyan) / 0.5);
}

.term-settings-ic {
  width: 0.95rem;
  height: 0.95rem;
}

.term-alert {
  padding: 0.75rem 1.1rem 0;
}

.term-body {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.1rem;
  font-size: 0.82rem;
  line-height: 1.75;
  cursor: text;
}

.line {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem;
}

.prompt {
  color: rgb(var(--h-lime));
  font-weight: 700;
}

.txt {
  white-space: pre-wrap;
  word-break: break-word;
}

.k-cmd .txt {
  color: var(--h-text-1);
}

.k-out .txt {
  color: var(--h-text-2);
}

.k-dim .txt {
  color: var(--h-text-3);
}

.k-err .txt {
  color: rgb(var(--h-pink));
}

.line-items {
  width: 100%;
  margin: 0.15rem 0 0.35rem;
  padding: 0;
  list-style: none;
}

.line-items li {
  min-width: 0;
}

.line-items a,
.line-items button {
  display: block;
  width: 100%;
  padding: 0.05rem 0;
  border: 0;
  background: none;
  color: rgb(var(--h-cyan));
  font: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.line-items a:hover,
.line-items button:hover {
  color: var(--h-text-1);
  text-decoration: underline;
}

.cmd-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.35rem;
}

.cmd-input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--h-text-1);
  font: inherit;
  line-height: 1.75;
  caret-color: rgb(var(--h-cyan));
}

.cmd-input::placeholder {
  color: var(--h-text-3);
}

.term-foot {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.65rem 0.9rem;
  border-top: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
}

.foot-label {
  font-size: 0.66rem;
  color: var(--h-text-3);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.chip {
  padding: 0.18rem 0.55rem;
  border-radius: 4px;
  border: 1px solid var(--h-border);
  background: transparent;
  color: var(--h-text-2);
  font: inherit;
  font-size: 0.68rem;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.chip:hover {
  color: rgb(var(--h-cyan));
  border-color: rgb(var(--h-cyan) / 0.5);
}

/* ---------- 右侧面板 ---------- */
.side {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.panel {
  padding: 1rem 1.05rem 1.1rem;
  border-radius: var(--h-radius-sm);
}

.panel-title {
  margin: 0 0 0.7rem;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

.info {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.info > div {
  display: grid;
  grid-template-columns: 5.2rem minmax(0, 1fr);
  gap: 0.5rem;
  font-size: 0.76rem;
}

.info dt {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--h-text-3);
}

.info dd {
  margin: 0;
  color: var(--h-text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bars {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.bar-row {
  display: grid;
  grid-template-columns: 3rem minmax(0, 1fr) 3rem;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.7rem;
}

.bar-label {
  color: var(--h-text-2);
}

.bar-track {
  position: relative;
  display: block;
  height: 4px;
  background: var(--h-fill-1);
  overflow: hidden;
}

.bar-track i {
  position: absolute;
  inset: 0 auto 0 0;
  background: rgb(var(--h-cyan));
}

.bar-val {
  color: var(--h-text-3);
  text-align: right;
}

.heat {
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: repeat(7, 5px);
  grid-auto-columns: 5px;
  gap: 2px;
  overflow-x: auto;
  padding-bottom: 0.3rem;
}

.heat i {
  display: block;
  background: var(--h-grid-line);
}

.heat .lv-1 {
  background: rgb(var(--h-cyan) / 0.3);
}

.heat .lv-2 {
  background: rgb(var(--h-cyan) / 0.55);
}

.heat .lv-3 {
  background: rgb(var(--h-violet) / 0.8);
}

.heat .lv-4 {
  background: rgb(var(--h-pink));
}

.panel-note {
  margin: 0.55rem 0 0;
  font-size: 0.66rem;
  color: var(--h-text-3);
}

.links {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.25rem;
  border: 0;
  border-radius: 0.4rem;
  background: none;
  color: var(--h-text-2);
  font-family: inherit;
  font-size: 0.78rem;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.link:hover {
  color: var(--h-text-1);
  background-color: var(--h-fill-1);
}

.link-ic {
  width: 0.85rem;
  height: 0.85rem;
  flex-shrink: 0;
  color: var(--h-text-3);
}

/* ---------- 响应式 ---------- */
@media (max-width: 1024px) {
  .term-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .side {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  }

  .term-settings {
    display: grid;
    width: 2.4rem;
    height: 2.4rem;
  }
}

@media (max-width: 640px) {
  .term-shell {
    padding: max(0.6rem, env(safe-area-inset-top, 0px)) 0.6rem
      calc(0.6rem + env(safe-area-inset-bottom, 0px));
  }

  /* 终端占满首屏，信息面板在其下方；不再强制 100svh 以免面板永远够不到 */
  .term-window {
    min-height: min(34rem, calc(100svh - 1.2rem));
  }

  .term-bar {
    gap: 0.5rem;
    padding: 0.5rem 0.7rem;
  }

  .term-title {
    font-size: 0.66rem;
  }

  .term-body {
    font-size: 0.78rem;
    padding: 0.85rem 0.8rem;
  }

  /* 16px 可避免 iOS Safari 聚焦输入框时自动放大页面 */
  .cmd-input,
  .cmd-row .prompt {
    font-size: 16px;
    line-height: 1.6;
  }

  .term-foot {
    padding: 0.55rem 0.7rem;
  }

  /* 快捷命令在小屏上排成可横向滚动的单行，避免占掉半屏高度；
     右侧渐隐提示还有更多命令可滑动 */
  .chips {
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 0.15rem;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    mask-image: linear-gradient(90deg, #000 0%, #000 88%, transparent 100%);
    -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 88%, transparent 100%);
  }

  .chips::-webkit-scrollbar {
    display: none;
  }

  .chip {
    flex-shrink: 0;
    min-height: 2.1rem;
    padding: 0.35rem 0.7rem;
    font-size: 0.72rem;
  }

  .side {
    grid-template-columns: minmax(0, 1fr);
  }

  .links .link {
    min-height: 2.6rem;
    padding: 0.55rem 0.4rem;
    font-size: 0.84rem;
  }
}
</style>
