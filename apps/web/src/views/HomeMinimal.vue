<script setup lang="ts">
/**
 * 展示页（Minimal）——纸面编辑式单栏。
 *
 * 保留「文档」的内核：左侧索引 + 编号清单，但重做视觉：
 * - 大字号排版 + 高对比的纸面底色，不再是一片灰暗的小字；
 * - 品牌蓝作为唯一强调色，只出现在编号、进度与悬停态；
 * - 项目是可整行悬停的索引条目，右侧带分类与域名；
 * - 右侧「状态卡」把天气、运行天数与统计放在首屏。
 */
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { settings, typingPhrases, DEFAULT_AVATAR } from "../lib/settings";
import { useSiteData } from "../composables/useSiteData";
import { useTyping } from "../composables/useTyping";
import { useHitokoto } from "../composables/useHitokoto";
import { useTimeCapsule, capsuleNameKey } from "../composables/useTimeCapsule";
import { useWeather } from "../composables/useWeather";
import { useGithubContributions } from "../composables/useGithubContributions";
import { useClock } from "../composables/useClock";
import HomeControls from "../components/home/HomeControls.vue";
import ContributionHeatmap from "../components/home/ContributionHeatmap.vue";
import DataErrorNotice from "../components/home/DataErrorNotice.vue";
import GuestSettingsDrawer from "../components/home/GuestSettingsDrawer.vue";
import MusicPlayer from "../components/MusicPlayer.vue";
import AppIcon from "../components/AppIcon.vue";
import WeatherIcon from "../components/WeatherIcon.vue";

const { t } = useI18n();

const { projects, categories, socials, error: sitesError, refetch: refetchSites } = useSiteData();
const { text: typed } = useTyping(typingPhrases);
const { text: quoteText, from: quoteFrom, refresh: refreshQuote } = useHitokoto();
const { items: capsuleItems } = useTimeCapsule();
const { weather, city } = useWeather();
const { time, date } = useClock();
const {
  weeks: ghWeeks,
  stats: ghStats,
  loading: ghLoading,
  error: ghError,
  loaded: ghLoaded,
  load: loadGh,
  refresh: refreshGh,
} = useGithubContributions(() => settings.githubUsername);

const settingsOpen = ref(false);
const activeCat = ref<string>("all");
const year = new Date().getFullYear();

const hasGithub = computed(() => Boolean(settings.githubUsername.trim()));

const navLinks = computed(() => {
  const list = [
    { id: "projects", key: "nav.projects" },
    { id: "about", key: "nav.about" },
  ];
  if (hasGithub.value) list.push({ id: "activity", key: "layout.activity" });
  return list;
});

const visibleProjects = computed(() =>
  activeCat.value === "all"
    ? projects.value
    : projects.value.filter((p) => p.categoryId === activeCat.value),
);

const siteDays = computed(() => {
  const raw = settings.siteStart?.trim();
  if (!raw) return null;
  const start = new Date(raw);
  if (Number.isNaN(start.getTime())) return null;
  const diff = Date.now() - start.getTime();
  return diff < 0 ? null : Math.floor(diff / 86400000);
});

const catNames = computed(() => {
  const map: Record<string, string> = {};
  for (const c of categories.value) map[c.id] = c.name;
  return map;
});

onMounted(() => {
  if (hasGithub.value) void loadGh();
});

/* 站点设置异步加载完成后再拉一次贡献图 */
watch(
  () => settings.githubUsername,
  (name) => {
    if (name.trim()) void loadGh();
  },
);

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function catName(id: string | null | undefined) {
  if (!id) return t("admin.uncategorized");
  return catNames.value[id] ?? "—";
}

function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function host(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}
</script>

<template>
  <div class="mn-shell">
    <!-- 左侧索引 -->
    <aside class="mn-rail">
      <div class="rail-head">
        <button type="button" class="brand" @click="go('top')">
          <span class="brand-mark">◆</span>
          <span class="brand-text">
            <span class="brand-name">{{ settings.siteName }}</span>
            <span class="brand-sub">{{ settings.author }}</span>
          </span>
        </button>
      </div>

      <nav class="rail-nav" aria-label="primary">
        <p class="rail-label">{{ t("layout.index") }}</p>
        <button
          v-for="(l, i) in navLinks"
          :key="l.id"
          type="button"
          class="rail-link"
          @click="go(l.id)"
        >
          <span class="rail-num">{{ pad(i + 1) }}</span>
          <span class="rail-name">{{ t(l.key) }}</span>
          <span class="rail-dash" aria-hidden="true" />
        </button>
      </nav>

      <div class="rail-foot">
        <p class="rail-loc"><span class="live-dot" />{{ city || settings.location }}</p>
        <p class="rail-time">{{ time }}</p>
        <HomeControls variant="text" @settings="settingsOpen = true" />
      </div>
    </aside>

    <main id="top" class="mn-main">
      <!-- 首屏 -->
      <header class="mn-hero">
        <div class="hero-meta">
          <span>{{ t("layout.index") }} / {{ year }}</span>
          <span class="hero-date">{{ date }}</span>
        </div>

        <div class="hero-grid">
          <div class="hero-copy">
            <div class="hero-id">
              <img
                class="hero-avatar"
                :src="settings.avatar || DEFAULT_AVATAR"
                :alt="settings.author"
              />
              <span class="hero-live"><i />{{ t("status.time") }}</span>
            </div>

            <h1 class="hero-name">{{ settings.author }}</h1>
            <p class="hero-lede">{{ settings.description }}</p>
            <p class="hero-typing"><i class="caret" aria-hidden="true" /><span>{{ typed }}</span></p>

            <div class="hero-actions">
              <button type="button" class="act act-solid" @click="go('projects')">
                {{ t("projects.title") }}
                <span aria-hidden="true">↗</span>
              </button>
              <button type="button" class="act" @click="go('about')">{{ t("about.title") }}</button>
            </div>
          </div>

          <div class="hero-side">
            <div class="side-card weather-card">
              <WeatherIcon v-if="weather" :name="weather.icon" class="weather-icon" />
              <span v-if="weather" class="weather-temp">{{ weather.temp }}°</span>
              <span class="side-label">{{ weather ? t(weather.labelKey) : t("weather.loading") }}</span>
              <span class="side-sub">{{ city || settings.location }}</span>
            </div>

            <div class="side-card day-card">
              <span class="side-label">{{ t("status.age") }}</span>
              <span class="day-num">{{ siteDays ?? "—" }}</span>
              <span class="side-sub">{{ t("status.days") }}</span>
            </div>

            <div class="side-stats">
              <div>
                <b>{{ projects.length }}</b>
                <span>{{ t("about.statProjects") }}</span>
              </div>
              <div>
                <b>{{ categories.length }}</b>
                <span>{{ t("about.statCategories") }}</span>
              </div>
              <div>
                <b>{{ socials.length }}</b>
                <span>{{ t("about.statSocials") }}</span>
              </div>
            </div>
          </div>
        </div>

        <button type="button" class="scroll-cue" @click="go('projects')">
          <span aria-hidden="true" />{{ t("layout.scroll") }}
        </button>
      </header>

      <!-- 项目 -->
      <section id="projects" class="sec">
        <header class="sec-head">
          <span class="sec-num">01</span>
          <h2 class="sec-title">{{ t("projects.headline") }}</h2>
          <span class="sec-line" />
          <span class="sec-count">{{ visibleProjects.length }} {{ t("projects.unit") }}</span>
        </header>

        <DataErrorNotice v-if="sitesError && !visibleProjects.length" :retry="refetchSites" />

        <div class="filters">
          <button
            type="button"
            :class="{ active: activeCat === 'all' }"
            @click="activeCat = 'all'"
          >
            {{ t("projects.all") }}
          </button>
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            :class="{ active: activeCat === cat.id }"
            @click="activeCat = cat.id"
          >
            {{ cat.name }}
          </button>
        </div>

        <ol class="work">
          <li v-for="(p, i) in visibleProjects" :key="p.id" class="work-item">
            <a class="work-link" :href="p.url" target="_blank" rel="noopener">
              <span class="w-idx">{{ pad(i + 1) }}</span>
              <span class="w-main">
                <span class="w-title">
                  {{ p.name }}
                  <em v-if="p.featured">{{ t("projects.featured") }}</em>
                </span>
                <span v-if="p.description" class="w-desc">{{ p.description }}</span>
                <span v-if="p.tags.length" class="w-tags">
                  <span v-for="tag in p.tags" :key="tag">{{ tag }}</span>
                </span>
              </span>
              <span class="w-meta">
                <span class="w-cat">{{ catName(p.categoryId) }}</span>
                <span class="w-host">{{ host(p.url) }}</span>
              </span>
              <span class="w-arrow" aria-hidden="true">↗</span>
            </a>
          </li>
        </ol>
        <p v-if="!visibleProjects.length && !sitesError" class="empty">{{ t("projects.empty") }}</p>
      </section>

      <!-- 关于 + 时光胶囊 -->
      <section id="about" class="sec">
        <header class="sec-head">
          <span class="sec-num">02</span>
          <h2 class="sec-title">{{ t("about.headline") }}</h2>
          <span class="sec-line" />
        </header>

        <div class="about-grid">
          <div class="about-main">
            <p class="about-text">{{ settings.description }}</p>
            <p class="about-meta">
              <span>{{ settings.location }}</span>
              <span v-if="weather">· {{ weather.temp }}°C {{ t(weather.labelKey) }}</span>
              <span v-if="siteDays !== null">· {{ t("status.age") }} {{ siteDays }} {{ t("status.days") }}</span>
            </p>

            <h3 class="sub-title">{{ t("layout.elsewhere") }}</h3>
            <ul class="socials">
              <li v-for="s in socials" :key="s.id">
                <a :href="s.url" target="_blank" rel="noopener">
                  <AppIcon :name="s.icon" class="soc-ic" />
                  <span class="soc-label">{{ s.label }}</span>
                  <span class="soc-url">{{ host(s.url) }}</span>
                </a>
              </li>
            </ul>
            <p v-if="!socials.length && !sitesError" class="empty">{{ t("social.empty") }}</p>
          </div>

          <aside class="capsule">
            <h3 class="sub-title">{{ t("capsule.title") }}</h3>
            <div v-for="item in capsuleItems" :key="item.tag" class="cap">
              <div class="cap-head">
                <span class="cap-label">{{ t(capsuleNameKey[item.tag]) }}</span>
                <span class="cap-value">{{ item.percentage }}<i>%</i></span>
              </div>
              <span class="cap-track"><i :style="{ width: `${item.percentage}%` }" /></span>
            </div>
          </aside>
        </div>
      </section>

      <!-- 一言 -->
      <section class="quote-sec">
        <span class="quote-mark" aria-hidden="true">“</span>
        <blockquote class="quote">
          <p>{{ quoteText || t("hitokoto.loading") }}</p>
          <footer>
            <cite>{{ quoteFrom || t("hitokoto.anonymous") }}</cite>
            <button type="button" class="refresh" @click="refreshQuote">
              {{ t("hitokoto.refresh") }}
            </button>
          </footer>
        </blockquote>
      </section>

      <!-- GitHub 贡献 -->
      <section v-if="hasGithub" id="activity" class="sec">
        <header class="sec-head">
          <span class="sec-num">03</span>
          <h2 class="sec-title">{{ t("github.title") }}</h2>
          <span class="sec-line" />
          <a
            class="sec-count sec-link"
            :href="`https://github.com/${settings.githubUsername}`"
            target="_blank"
            rel="noopener"
          >
            @{{ settings.githubUsername }}
          </a>
        </header>

        <p v-if="ghLoading" class="gh-state">{{ t("github.loading") }}</p>
        <p v-else-if="ghError && !ghLoaded" class="gh-state">
          {{ t("github.error") }}
          <button type="button" class="refresh" @click="refreshGh">{{ t("github.retry") }}</button>
        </p>
        <template v-else-if="ghLoaded">
          <ContributionHeatmap :weeks="ghWeeks" variant="minimal" />
          <div class="gh-stats">
            <div>
              <b>{{ ghStats.total.toLocaleString() }}</b>
              <span>{{ t("github.total") }}</span>
            </div>
            <div>
              <b>{{ ghStats.activeDays }}</b>
              <span>{{ t("github.activeDays") }}</span>
            </div>
            <div>
              <b>{{ ghStats.maxDay }}</b>
              <span>{{ t("github.maxDay") }}</span>
            </div>
            <div>
              <b>{{ ghStats.rate }}%</b>
              <span>{{ t("github.rate") }}</span>
            </div>
          </div>
        </template>
      </section>

      <footer class="mn-foot">
        <span>© {{ year }} {{ settings.author }}</span>
        <span>{{ settings.siteName }}</span>
        <span class="dim">{{ t("footer.built") }}</span>
      </footer>
    </main>

    <MusicPlayer />
    <GuestSettingsDrawer :show="settingsOpen" @close="settingsOpen = false" />
  </div>
</template>

<style scoped>
.mn-shell {
  min-height: 100svh;
  display: grid;
  grid-template-columns: 17.5rem minmax(0, 1fr);
  position: relative;
  isolation: isolate;
  background-color: var(--h-surface);
  color: var(--h-text-1);
}

/* 用 fixed 背景层代替 background-attachment: fixed：
   视觉效果一致，但滚动时不再逐帧重绘整页背景。 */
.mn-shell::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  background-image: var(--h-backdrop);
  pointer-events: none;
}

/* ---------- 左侧索引 ---------- */
.mn-rail {
  position: sticky;
  top: 0;
  align-self: start;
  height: 100svh;
  display: flex;
  flex-direction: column;
  gap: 2.6rem;
  padding: 2.2rem 1.8rem;
  border-right: 1px solid var(--h-border);
  background-color: color-mix(in oklab, var(--h-surface) 74%, transparent);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 2.2rem;
  height: 2.2rem;
  flex-shrink: 0;
  border: 1px solid var(--h-border-strong);
  border-radius: 50%;
  color: rgb(var(--h-cyan));
  font-size: 0.75rem;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.brand-name {
  font-size: 0.9rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.brand-sub {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.rail-nav {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.rail-label {
  margin: 0 0 0.55rem 0.1rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

.rail-link {
  display: grid;
  grid-template-columns: 2.1rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.7rem;
  padding: 0.55rem 0.55rem 0.55rem 0.1rem;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--h-text-2);
  font: inherit;
  font-size: 0.84rem;
  text-align: left;
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease, padding-left 0.2s ease;
}

.rail-link:hover {
  padding-left: 0.5rem;
  background-color: var(--h-fill-1);
  color: var(--h-text-1);
}

.rail-num {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.rail-dash {
  width: 1.4rem;
  height: 1px;
  background-color: var(--h-border);
  transition: width 0.25s ease, background-color 0.25s ease;
}

.rail-link:hover .rail-dash {
  width: 2rem;
  background-color: rgb(var(--h-cyan));
}

.rail-foot {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.rail-loc {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.live-dot {
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 50%;
  background-color: rgb(var(--h-cyan));
  box-shadow: 0 0 0 3px rgb(var(--h-cyan) / 0.16);
}

.rail-time {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.82rem;
  color: var(--h-text-2);
  font-variant-numeric: tabular-nums;
}

/* ---------- 主体 ---------- */
.mn-main {
  width: 100%;
  max-width: 78rem;
  padding: clamp(2rem, 4vw, 4rem) clamp(1.25rem, 5vw, 4.5rem) 3rem;
}

.hero-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

.hero-date {
  letter-spacing: 0.04em;
  text-align: right;
}

.mn-hero {
  padding-bottom: clamp(2.5rem, 5vw, 3.5rem);
  border-bottom: 1px solid var(--h-border);
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(16rem, 0.85fr);
  align-items: end;
  gap: clamp(2rem, 6vw, 5rem);
  margin-top: clamp(2.2rem, 5vw, 4rem);
}

.hero-id {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  margin-bottom: 1.2rem;
}

.hero-avatar {
  width: 3.1rem;
  height: 3.1rem;
  object-fit: cover;
  border-radius: 50%;
  border: 1px solid var(--h-border-strong);
  box-shadow: 0 0 0 4px var(--h-fill-1);
}

.hero-live {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

.hero-live i {
  width: 0.36rem;
  height: 0.36rem;
  border-radius: 50%;
  background-color: rgb(var(--h-cyan));
}

.hero-name {
  margin: 0;
  font-family: var(--h-font-display);
  font-size: clamp(3.4rem, 8.5vw, 7.5rem);
  font-weight: 800;
  line-height: 0.92;
  letter-spacing: -0.06em;
}

.hero-name::after {
  content: ".";
  color: rgb(var(--h-cyan));
}

.hero-lede {
  max-width: 34rem;
  margin: 1.4rem 0 0;
  font-size: clamp(1rem, 1.5vw, 1.16rem);
  line-height: 1.8;
  color: var(--h-text-2);
}

.hero-typing {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0.85rem 0 0;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--h-text-3);
}

.caret {
  display: inline-block;
  width: 1px;
  height: 1em;
  background-color: rgb(var(--h-cyan));
  animation: mn-blink 1s steps(1) infinite;
}

@keyframes mn-blink {
  50% {
    opacity: 0;
  }
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: 2rem;
}

.act {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.05rem;
  border: 1px solid var(--h-border);
  border-radius: 8px;
  background: transparent;
  color: var(--h-text-2);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease,
    transform 0.2s ease;
}

.act:hover {
  color: var(--h-text-1);
  border-color: var(--h-border-strong);
  background-color: var(--h-fill-1);
  transform: translateY(-1px);
}

.act-solid {
  border-color: transparent;
  background-color: rgb(var(--h-cyan));
  color: var(--h-on-accent);
}

.act-solid:hover {
  color: var(--h-on-accent);
  background-color: rgb(var(--h-cyan));
  border-color: transparent;
  filter: brightness(1.06);
}

.hero-side {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.side-card {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 1rem 1.05rem;
  border: 1px solid var(--h-border);
  border-radius: 12px;
  background-color: var(--h-fill-1);
}

.weather-card {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
}

.weather-icon {
  width: 1.55rem;
  height: 1.55rem;
  color: rgb(var(--h-cyan));
}

.weather-temp {
  font-family: var(--h-font-display);
  font-size: 1.95rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.04em;
}

.side-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

.side-sub {
  margin-left: auto;
  font-size: 0.8rem;
  color: var(--h-text-2);
}

.day-card {
  align-items: flex-start;
}

.day-num {
  font-family: var(--h-font-display);
  font-size: 2.7rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.05em;
}

.side-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  overflow: hidden;
  border: 1px solid var(--h-border);
  border-radius: 12px;
  background-color: var(--h-border);
}

.side-stats > div {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.85rem 0.7rem;
  background-color: var(--h-surface);
}

.side-stats b {
  font-family: var(--h-font-display);
  font-size: 1.25rem;
  font-weight: 800;
  line-height: 1;
}

.side-stats span {
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.scroll-cue {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin-top: 2rem;
  padding: 0;
  border: 0;
  background: none;
  color: var(--h-text-3);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  cursor: pointer;
  transition: color 0.2s ease;
}

.scroll-cue span {
  width: 2.2rem;
  height: 1px;
  background-color: var(--h-border-strong);
  transition: width 0.25s ease, background-color 0.25s ease;
}

.scroll-cue:hover {
  color: var(--h-text-1);
}

.scroll-cue:hover span {
  width: 2.8rem;
  background-color: rgb(var(--h-cyan));
}

/* ---------- 区块 ---------- */
.sec {
  padding-top: clamp(2.8rem, 6vw, 4.5rem);
}

.sec-head {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.6rem;
}

.sec-num {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  color: rgb(var(--h-cyan));
}

.sec-title {
  margin: 0;
  font-family: var(--h-font-display);
  font-size: clamp(1.3rem, 2.4vw, 1.85rem);
  font-weight: 750;
  letter-spacing: -0.035em;
}

.sec-line {
  flex: 1;
  height: 1px;
  background-color: var(--h-border);
}

.sec-count {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

a.sec-count:hover {
  color: var(--h-text-1);
}

/* ---------- 分类筛选 ---------- */
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 1.3rem;
}

.filters button {
  padding: 0.38rem 0.82rem;
  border: 1px solid var(--h-border);
  border-radius: 999px;
  background: transparent;
  color: var(--h-text-2);
  font: inherit;
  font-size: 0.8rem;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
}

.filters button:hover {
  color: var(--h-text-1);
  border-color: var(--h-border-strong);
}

.filters button.active {
  border-color: transparent;
  background-color: rgb(var(--h-cyan));
  color: var(--h-on-accent);
}

/* ---------- 项目索引 ---------- */
.work {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--h-border);
}

.work-item {
  border-bottom: 1px solid var(--h-border);
}

.work-link {
  position: relative;
  display: grid;
  grid-template-columns: 2.6rem minmax(0, 1fr) auto 1.3rem;
  align-items: center;
  gap: 1.2rem;
  padding: 1.25rem 0.4rem;
  color: inherit;
  text-decoration: none;
  transition: padding 0.25s ease, background-color 0.25s ease;
}

.work-link::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 2px;
  background-color: rgb(var(--h-cyan));
  transform: scaleY(0);
  transform-origin: top;
  transition: transform 0.25s ease;
}

.work-link:hover {
  padding-right: 0.9rem;
  padding-left: 1rem;
  background-color: var(--h-fill-1);
}

.work-link:hover::before {
  transform: scaleY(1);
}

.w-idx {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.w-main {
  min-width: 0;
}

.w-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  font-family: var(--h-font-display);
  font-size: clamp(1.05rem, 1.7vw, 1.3rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}

.w-title em {
  padding: 0.08rem 0.4rem;
  border: 1px solid rgb(var(--h-cyan) / 0.35);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-style: normal;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgb(var(--h-cyan));
}

.w-desc {
  display: block;
  max-width: 42rem;
  margin-top: 0.32rem;
  font-size: 0.82rem;
  line-height: 1.6;
  color: var(--h-text-3);
}

.w-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.28rem;
  margin-top: 0.55rem;
}

.w-tags > span {
  padding: 0.08rem 0.36rem;
  border: 1px solid var(--h-border);
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.w-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.22rem;
  text-align: right;
}

.w-cat {
  font-size: 0.76rem;
  color: var(--h-text-2);
  white-space: nowrap;
}

.w-host {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
  white-space: nowrap;
}

.w-arrow {
  font-size: 1rem;
  color: var(--h-text-3);
  transition: transform 0.22s ease, color 0.22s ease;
}

.work-link:hover .w-arrow {
  color: rgb(var(--h-cyan));
  transform: translate(3px, -3px);
}

.empty {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--h-text-3);
}

/* ---------- 关于 ---------- */
.about-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(17rem, 0.8fr);
  gap: clamp(2rem, 5vw, 4rem);
  align-items: start;
}

.about-text {
  max-width: 36rem;
  margin: 0;
  font-size: 1rem;
  line-height: 1.9;
  color: var(--h-text-2);
}

.about-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1rem;
  margin: 1rem 0 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.sub-title {
  margin: 2rem 0 0.75rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

.socials {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--h-border);
}

.socials li {
  border-bottom: 1px solid var(--h-border);
}

.socials a {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.7rem 0.3rem;
  color: var(--h-text-2);
  font-size: 0.84rem;
  text-decoration: none;
  transition: color 0.2s ease, padding-left 0.2s ease, background-color 0.2s ease;
}

.socials a:hover {
  padding-left: 0.7rem;
  background-color: var(--h-fill-1);
  color: var(--h-text-1);
}

.soc-ic {
  width: 0.9rem;
  height: 0.9rem;
  flex-shrink: 0;
  color: var(--h-text-3);
}

.soc-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.soc-url {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

/* 时光胶囊 */
.capsule {
  align-self: start;
  padding: 1.3rem 1.2rem 1.4rem;
  border: 1px solid var(--h-border);
  border-radius: 14px;
  background-color: var(--h-fill-1);
}

.capsule .sub-title {
  margin-top: 0;
}

.cap + .cap {
  margin-top: 1.05rem;
}

.cap-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}

.cap-label {
  font-size: 0.82rem;
  color: var(--h-text-2);
}

.cap-value {
  font-family: var(--h-font-display);
  font-size: 1.15rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  color: var(--h-text-1);
}

.cap-value i {
  margin-left: 1px;
  font-size: 0.75rem;
  font-style: normal;
  color: var(--h-text-3);
}

.cap-track {
  display: block;
  height: 4px;
  margin-top: 0.45rem;
  border-radius: 999px;
  background-color: var(--h-fill-2);
  overflow: hidden;
}

.cap-track i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background-color: rgb(var(--h-cyan));
}

/* ---------- 一言 ---------- */
.quote-sec {
  display: flex;
  align-items: flex-start;
  gap: clamp(1rem, 3vw, 2.2rem);
  margin-top: clamp(3rem, 7vw, 5rem);
  padding-top: clamp(2rem, 4vw, 3rem);
  border-top: 1px solid var(--h-border);
}

.quote-mark {
  font-family: var(--h-font-display);
  font-size: clamp(3.6rem, 9vw, 7rem);
  font-weight: 800;
  line-height: 0.62;
  color: rgb(var(--h-cyan) / 0.35);
  user-select: none;
}

.quote {
  flex: 1;
  min-width: 0;
  margin: 0;
}

.quote p {
  margin: 0;
  font-family: var(--h-font-display);
  font-size: clamp(1.35rem, 2.8vw, 2.1rem);
  font-weight: 500;
  line-height: 1.45;
  letter-spacing: -0.03em;
}

.quote footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  margin-top: 1.1rem;
}

.quote cite {
  margin-right: auto;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-style: normal;
  color: var(--h-text-3);
}

.refresh {
  padding: 0.32rem 0.62rem;
  border: 1px solid var(--h-border);
  border-radius: 6px;
  background: transparent;
  color: var(--h-text-3);
  font: inherit;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.refresh:hover {
  color: var(--h-text-1);
  border-color: var(--h-border-strong);
}

/* ---------- GitHub ---------- */
.gh-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  overflow: hidden;
  margin-top: 1.2rem;
  border: 1px solid var(--h-border);
  border-radius: 12px;
  background-color: var(--h-border);
}

.gh-stats > div {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.9rem 0.85rem;
  background-color: var(--h-surface);
}

.gh-stats b {
  font-family: var(--h-font-display);
  font-size: 1.5rem;
  font-weight: 750;
  line-height: 1;
  letter-spacing: -0.03em;
}

.gh-stats span {
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.gh-state {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--h-text-3);
}

.gh-state .refresh {
  margin-left: 0.6rem;
}

/* ---------- 页脚 ---------- */
.mn-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  margin-top: clamp(3rem, 6vw, 5rem);
  padding-top: 1.2rem;
  border-top: 1px solid var(--h-border);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.mn-foot .dim {
  margin-left: auto;
}

/* ---------- 响应式 ---------- */
@media (max-width: 1100px) {
  .mn-shell {
    grid-template-columns: 14.5rem minmax(0, 1fr);
  }

  .mn-rail {
    padding: 1.8rem 1.3rem;
  }
}

@media (max-width: 900px) {
  /* 单列时改为普通流，sticky 索引栏才能跨越整个页面生效 */
  .mn-shell {
    display: block;
  }

  /* 手机端把索引栏吸顶，品牌/导航/设置入口随时可点 */
  .mn-rail {
    position: sticky;
    top: 0;
    z-index: 30;
    height: auto;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1.2rem;
    padding: 0.7rem 1rem;
    padding-top: max(0.7rem, env(safe-area-inset-top, 0px));
    border-right: 0;
    border-bottom: 1px solid var(--h-border);
    background-color: color-mix(in oklab, var(--h-surface) 88%, transparent);
  }

  .brand-mark {
    width: 2.35rem;
    height: 2.35rem;
  }

  .rail-nav {
    order: 3;
    flex-direction: row;
    align-items: center;
    flex-basis: 100%;
    gap: 0.4rem;
    margin-left: 0;
  }

  .rail-label {
    display: none;
  }

  .rail-link {
    display: flex;
    align-items: center;
    min-height: 2.4rem;
    padding: 0.4rem 0.75rem;
    border: 1px solid var(--h-border);
    border-radius: 999px;
    background-color: var(--h-fill-1);
  }

  .rail-link:hover {
    padding-left: 0.75rem;
    background-color: var(--h-fill-2);
  }

  .rail-num,
  .rail-dash {
    display: none;
  }

  .rail-foot {
    order: 2;
    margin-top: 0;
    margin-left: auto;
    flex-direction: row;
    align-items: center;
    gap: 0.9rem;
  }

  .mn-main {
    padding: 2.2rem 1.2rem calc(2.5rem + env(safe-area-inset-bottom, 0px));
  }
}

@media (max-width: 760px) {
  .hero-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
    align-items: start;
  }

  .hero-side {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .side-stats {
    grid-column: 1 / -1;
  }

  .about-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
  }

  .work-link {
    grid-template-columns: 1.8rem minmax(0, 1fr) 1rem;
    gap: 0.9rem;
  }

  .w-meta {
    display: none;
  }

  .gh-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .quote-sec {
    flex-direction: column;
    gap: 0.4rem;
  }
}

@media (max-width: 520px) {
  .hero-date {
    display: none;
  }

  .rail-loc,
  .rail-time {
    display: none;
  }

  .mn-rail {
    gap: 0.6rem 0.7rem;
    padding-right: 0.8rem;
    padding-left: 0.8rem;
  }

  .brand-text {
    max-width: 7.5rem;
  }

  .rail-nav {
    gap: 0.35rem;
  }

  .rail-link {
    min-height: 2.75rem;
    padding: 0.5rem 0.75rem;
    font-size: 0.82rem;
  }

  .rail-foot {
    margin-left: auto;
  }
}

/* 极窄屏（320px 左右）：隐藏站名，优先保证导航与设置按钮可点 */
@media (max-width: 380px) {
  .brand-text {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .caret {
    animation: none;
  }

  .rail-link,
  .work-link,
  .socials a,
  .act,
  .rail-dash,
  .scroll-cue span {
    transition: none;
  }
}
</style>