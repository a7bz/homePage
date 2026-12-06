<script setup lang="ts">
/**
 * 展示页（Sunset）——奶油纸面上的杂志编排。
 *
 * 视觉要点：
 * - 紧凑报头 + 单一主角大标题，避免「站名」「作者」两块巨字互相打架；
 * - 衬线标题（Noto Serif SC）拉开杂志感，正文仍是易读的无衬线；
 * - 封面图做成带错位印痕的图版，图注放在图片之外；
 * - 精选作品不再整块实色，改为淡陶土底 + 顶部色线；
 * - 一言改为无边框的大号衬线引文。
 */
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { settings, DEFAULT_AVATAR } from "../lib/settings";
import { resolveMediaUrl } from "../lib/media";
import { useSiteData } from "../composables/useSiteData";
import { useTyping } from "../composables/useTyping";
import { useHitokoto } from "../composables/useHitokoto";
import { useTimeCapsule, capsuleNameKey } from "../composables/useTimeCapsule";
import { useWeather } from "../composables/useWeather";
import { useClock } from "../composables/useClock";
import { useGithubContributions } from "../composables/useGithubContributions";
import HomeControls from "../components/home/HomeControls.vue";
import ContributionHeatmap from "../components/home/ContributionHeatmap.vue";
import DataErrorNotice from "../components/home/DataErrorNotice.vue";
import GuestSettingsDrawer from "../components/home/GuestSettingsDrawer.vue";
import MusicPlayer from "../components/MusicPlayer.vue";
import AppIcon from "../components/AppIcon.vue";
import WeatherIcon from "../components/WeatherIcon.vue";

const { t } = useI18n();

const { projects, categories, socials, error: sitesError, refetch: refetchSites } = useSiteData();
const { text: typed } = useTyping(() => settings.typing);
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

const coverSrc = computed(() => resolveMediaUrl(settings.cover) || "/images/background3.jpg");

const visibleProjects = computed(() =>
  activeCat.value === "all"
    ? projects.value
    : projects.value.filter((p) => p.categoryId === activeCat.value),
);

const featured = computed(() => visibleProjects.value.filter((p) => p.featured));
const rest = computed(() => visibleProjects.value.filter((p) => !p.featured));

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

const contents = computed(() => {
  const list = [
    {
      id: "works",
      key: "projects.title",
      meta: `${projects.value.length} ${t("projects.unit")}`,
    },
    { id: "about", key: "about.title", meta: settings.location || "—" },
  ];
  if (hasGithub.value) {
    list.push({ id: "activity", key: "layout.activity", meta: `@${settings.githubUsername}` });
  }
  return list;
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
  <div class="sg-shell">
    <!-- 报头 -->
    <header class="sg-mast">
      <div class="mast-line">
        <span class="mast-issue">{{ t("uiStyle.sunset") }} · {{ year }}</span>
        <span class="mast-date">{{ date }}</span>
      </div>

      <div class="mast-main">
        <button type="button" class="mast-brand" @click="go('top')">
          {{ settings.siteName }}
        </button>
        <div class="mast-side">
          <span class="mast-author">{{ settings.author }}</span>
          <span class="mast-loc">{{ city || settings.location }}</span>
          <HomeControls variant="pill" @settings="settingsOpen = true" />
        </div>
      </div>

      <div class="mast-rule" aria-hidden="true" />
    </header>

    <main id="top" class="sg-main">
      <!-- 封面 -->
      <section class="sg-cover">
        <div class="cover-copy">
          <p class="cover-kicker">
            <span class="k-line" aria-hidden="true" />{{ t("sunset.coverStory") }} · {{ year }}
          </p>
          <h1 class="cover-name">{{ settings.author }}<span>.</span></h1>
          <p class="cover-lede">{{ settings.description }}</p>
          <p class="cover-typing"><i class="type-caret" aria-hidden="true" />{{ typed }}</p>

          <dl class="cover-stats">
            <div>
              <dt>{{ t("status.time") }}</dt>
              <dd>{{ time }}</dd>
            </div>
            <div>
              <dt>{{ weather ? t(weather.labelKey) : t("weather.loading") }}</dt>
              <dd>{{ weather ? `${weather.temp}°C` : "—" }}</dd>
            </div>
            <div>
              <dt>{{ t("status.age") }}</dt>
              <dd>{{ siteDays === null ? "—" : `${siteDays} ${t("status.days")}` }}</dd>
            </div>
          </dl>

          <div class="cover-actions">
            <button type="button" class="cover-scroll" @click="go('works')">
              {{ t("layout.scroll") }} <span aria-hidden="true">↓</span>
            </button>
            <div v-if="socials.length" class="cover-socials">
              <a
                v-for="s in socials"
                :key="s.id"
                class="cover-social"
                :href="s.url"
                target="_blank"
                rel="noopener"
                :title="s.label"
              >
                <AppIcon :name="s.icon" class="cover-ic" />
              </a>
            </div>
          </div>
        </div>

        <figure class="cover-figure">
          <div class="figure-frame">
            <img :src="coverSrc" alt="" />
          </div>
          <figcaption class="figure-caption">
            <span class="fig-no">NO. 01</span>
            <span class="fig-title">{{ settings.siteName }}</span>
            <span class="fig-meta">{{ city || settings.location }} · {{ year }}</span>
          </figcaption>
        </figure>
      </section>

      <!-- 目录 -->
      <nav class="sg-contents" aria-label="contents">
        <span class="contents-label">{{ t("layout.index") }}</span>
        <div class="toc-list">
          <button
            v-for="(c, i) in contents"
            :key="c.id"
            type="button"
            class="toc"
            @click="go(c.id)"
          >
            <span class="toc-no">{{ pad(i + 1) }}</span>
            <b class="toc-title">{{ t(c.key) }}</b>
            <span class="toc-meta">{{ c.meta }}</span>
            <span class="toc-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </nav>

      <!-- 时光胶囊 -->
      <section class="sg-figures">
        <div class="figures-head">
          <span class="figures-label">{{ t("capsule.title") }}</span>
        </div>
        <div class="figures-grid">
          <div v-for="item in capsuleItems" :key="item.tag" class="figure-stat">
            <span class="figure-value">{{ item.percentage }}<i>%</i></span>
            <span class="figure-label">{{ t(capsuleNameKey[item.tag]) }}</span>
            <span class="figure-track"><i :style="{ width: `${item.percentage}%` }" /></span>
          </div>
        </div>
      </section>

      <!-- 作品 -->
      <section id="works" class="sg-section">
        <header class="sec-head">
          <span class="sec-no">01</span>
          <h2 class="sec-title">{{ t("projects.title") }}</h2>
          <span class="sec-rule" />
          <span class="sec-note">{{ visibleProjects.length }} {{ t("projects.unit") }}</span>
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
            v-for="c in categories"
            :key="c.id"
            type="button"
            :class="{ active: activeCat === c.id }"
            @click="activeCat = c.id"
          >
            {{ c.name }}
          </button>
        </div>

        <div v-if="featured.length" class="feature-grid">
          <a
            v-for="(p, i) in featured"
            :key="p.id"
            class="feature"
            :class="{ primary: i === 0 }"
            :href="p.url"
            target="_blank"
            rel="noopener"
          >
            <span class="feature-top">
              <span class="feature-cat">{{ catName(p.categoryId) }}</span>
              <span class="feature-no">{{ pad(i + 1) }}</span>
            </span>
            <span class="feature-name">{{ p.name }}</span>
            <span v-if="p.description" class="feature-desc">{{ p.description }}</span>
            <span class="feature-foot">
              <span class="feature-tags">{{ p.tags.slice(0, 3).join(" · ") }}</span>
              <span class="feature-arrow" aria-hidden="true">↗</span>
            </span>
          </a>
        </div>

        <ol v-if="rest.length" class="articles">
          <li v-for="(p, i) in rest" :key="p.id">
            <a class="article" :href="p.url" target="_blank" rel="noopener">
              <span class="article-no">{{ pad(featured.length + i + 1) }}</span>
              <span class="article-main">
                <span class="article-title">{{ p.name }}</span>
                <span v-if="p.description" class="article-desc">{{ p.description }}</span>
                <span v-if="p.tags.length" class="article-tags">{{ p.tags.join("  /  ") }}</span>
              </span>
              <span class="article-meta">
                <span>{{ catName(p.categoryId) }}</span>
                <span class="article-host">{{ host(p.url) }}</span>
              </span>
              <span class="article-arrow" aria-hidden="true">↗</span>
            </a>
          </li>
        </ol>
        <p v-if="!visibleProjects.length && !sitesError" class="empty">{{ t("projects.empty") }}</p>
      </section>

      <!-- 关于 + 编辑手记 -->
      <section class="sg-split">
        <article id="about" class="about">
          <header class="sec-head">
            <span class="sec-no">02</span>
            <h2 class="sec-title">{{ t("about.title") }}</h2>
            <span class="sec-rule" />
          </header>

          <div class="about-intro">
            <img
              class="about-avatar"
              :src="settings.avatar || DEFAULT_AVATAR"
              :alt="settings.author"
            />
            <div>
              <h3 class="about-name">{{ settings.author }}</h3>
              <p class="about-where">
                <WeatherIcon v-if="weather" :name="weather.icon" class="where-ic" />
                {{ city || settings.location }}
                <template v-if="weather"> · {{ weather.temp }}°C</template>
              </p>
            </div>
          </div>

          <p class="about-text">{{ settings.description }}</p>

          <div class="about-stats">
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

          <h3 class="about-sub">{{ t("layout.elsewhere") }}</h3>
          <p v-if="!socials.length && !sitesError" class="empty">{{ t("social.empty") }}</p>
          <ul v-else class="socials">
            <li v-for="s in socials" :key="s.id">
              <a :href="s.url" target="_blank" rel="noopener">
                <AppIcon :name="s.icon" class="soc-ic" />
                <span class="soc-label">{{ s.label }}</span>
                <span class="soc-host">{{ host(s.url) }}</span>
              </a>
            </li>
          </ul>
        </article>

        <article class="editorial">
          <header class="sec-head">
            <span class="sec-no">03</span>
            <h2 class="sec-title">{{ t("sunset.quote") }}</h2>
            <span class="sec-rule" />
          </header>

          <blockquote class="pull">
            <span class="pull-mark" aria-hidden="true">“</span>
            <p>{{ quoteText || t("hitokoto.loading") }}</p>
            <cite>— {{ quoteFrom || t("hitokoto.anonymous") }}</cite>
          </blockquote>
          <button type="button" class="pull-refresh" @click="refreshQuote">
            {{ t("hitokoto.refresh") }}
          </button>

          <div class="editor-note">
            <span class="note-time">{{ time }}</span>
            <span>{{ date }}</span>
          </div>
        </article>
      </section>

      <!-- GitHub -->
      <section v-if="hasGithub" id="activity" class="sg-section">
        <header class="sec-head">
          <span class="sec-no">04</span>
          <h2 class="sec-title">{{ t("github.title") }}</h2>
          <span class="sec-rule" />
          <a
            class="sec-note sec-link"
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
          <button type="button" class="pull-refresh inline" @click="refreshGh">
            {{ t("github.retry") }}
          </button>
        </p>
        <template v-else-if="ghLoaded">
          <ContributionHeatmap :weeks="ghWeeks" variant="sunset" />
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

      <footer class="sg-foot">
        <span class="foot-brand">{{ settings.siteName }}</span>
        <div class="foot-meta">
          <span>© {{ year }} {{ settings.author }}</span>
          <span>{{ t("footer.built") }}</span>
        </div>
      </footer>
    </main>

    <MusicPlayer />
    <GuestSettingsDrawer :show="settingsOpen" @close="settingsOpen = false" />
  </div>
</template>

<style scoped>
.sg-shell {
  --sg-serif: "Noto Serif SC", "Songti SC", "Source Han Serif SC", "SimSun", Georgia, serif;

  min-height: 100svh;
  position: relative;
  isolation: isolate;
  background-color: var(--h-surface);
  color: var(--h-text-1);
}

/* fixed 背景层，避免 background-attachment: fixed 在滚动时反复重绘 */
.sg-shell::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  background-image: var(--h-backdrop);
  pointer-events: none;
}

/* ---------- 报头 ---------- */
.sg-mast {
  width: min(86rem, 100%);
  margin: 0 auto;
  padding: 1.4rem clamp(1.2rem, 4vw, 3.6rem) 0;
}

.mast-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

.mast-issue {
  color: var(--h-text-2);
}

.mast-main {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 0.85rem 0 0.75rem;
}

.mast-brand {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font-family: var(--sg-serif);
  font-size: clamp(1.45rem, 2.3vw, 1.95rem);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: 0.06em;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
  transition: color 0.2s ease;
}

.mast-brand:hover {
  color: rgb(var(--h-cyan));
}

.mast-side {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.9rem;
}

.mast-author {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  color: var(--h-text-2);
}

.mast-loc {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  color: var(--h-text-3);
}

.mast-loc::before {
  content: "";
  width: 1.1rem;
  height: 1px;
  background-color: var(--h-border-strong);
}

.mast-rule {
  height: 5px;
  border-top: 2px solid var(--h-border-strong);
  border-bottom: 1px solid var(--h-border);
}

/* ---------- 主体 ---------- */
.sg-main {
  width: min(86rem, 100%);
  margin: 0 auto;
  padding: 0 clamp(1.2rem, 4vw, 3.6rem) calc(2rem + env(safe-area-inset-bottom, 0px));
}

/* 封面 */
.sg-cover {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(19rem, 0.88fr);
  align-items: center;
  gap: clamp(2rem, 5vw, 4.5rem);
  padding: clamp(2.4rem, 4.5vw, 3.6rem) 0 clamp(2.2rem, 4vw, 3.2rem);
}

.cover-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.cover-kicker {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

.k-line {
  width: 1.8rem;
  height: 1px;
  background-color: rgb(var(--h-cyan));
}

.cover-name {
  margin: 1rem 0 0;
  font-family: var(--sg-serif);
  font-size: clamp(3.4rem, 7.6vw, 6.4rem);
  font-weight: 900;
  line-height: 1.04;
  letter-spacing: 0.005em;
}

.cover-name span {
  color: rgb(var(--h-cyan));
}

.cover-lede {
  max-width: 32rem;
  margin: 1rem 0 0;
  font-size: 1.02rem;
  line-height: 1.95;
  text-wrap: pretty;
  color: var(--h-text-2);
}

.cover-typing {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0.8rem 0 0;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--h-text-3);
}

.type-caret {
  display: inline-block;
  width: 1px;
  height: 1em;
  flex-shrink: 0;
  background-color: rgb(var(--h-cyan));
  animation: sg-blink 1s steps(1) infinite;
}

@keyframes sg-blink {
  50% {
    opacity: 0;
  }
}

.cover-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem clamp(1.8rem, 4.5vw, 3.4rem);
  margin: 2rem 0 0;
  padding-top: 0.85rem;
  border-top: 1px solid var(--h-border-strong);
}

.cover-stats > div {
  min-width: 0;
}

.cover-stats dt {
  overflow: hidden;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--h-text-3);
}

.cover-stats dd {
  margin: 0.3rem 0 0;
  font-family: var(--h-font-display);
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  font-variant-numeric: tabular-nums;
}

.cover-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.5rem;
}

.cover-scroll {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0 0 0.25rem;
  border: 0;
  border-bottom: 1px solid rgb(var(--h-cyan));
  background: none;
  color: var(--h-text-1);
  font: inherit;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
  transition: gap 0.2s ease, color 0.2s ease;
}

.cover-scroll:hover {
  gap: 0.8rem;
  color: rgb(var(--h-cyan));
}

.cover-socials {
  display: flex;
  gap: 0.4rem;
}

.cover-social {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border: 1px solid var(--h-border);
  border-radius: 50%;
  color: var(--h-text-2);
  transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease,
    transform 0.2s ease;
}

.cover-social:hover {
  border-color: rgb(var(--h-cyan));
  background-color: rgb(var(--h-cyan) / 0.08);
  color: rgb(var(--h-cyan));
  transform: translateY(-2px);
}

.cover-ic {
  width: 0.9rem;
  height: 0.9rem;
}

.cover-figure {
  margin: 0;
}

.figure-frame {
  aspect-ratio: 4 / 3.15;
  overflow: hidden;
  border: 1px solid var(--h-border-strong);
  background-color: var(--h-fill-1);
  box-shadow:
    12px 12px 0 rgb(var(--h-cyan) / 0.06),
    12px 12px 0 1px rgb(var(--h-cyan) / 0.3);
}

.figure-frame img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: var(--h-wall-filter);
  transition: transform 0.9s cubic-bezier(0.22, 0.68, 0.32, 1);
}

.cover-figure:hover img {
  transform: scale(1.03);
}

.figure-caption {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  margin-top: 1rem;
  padding-top: 0.6rem;
  border-top: 1px solid var(--h-border);
}

.fig-no {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  color: rgb(var(--h-cyan));
}

.fig-title {
  font-family: var(--sg-serif);
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.fig-meta {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
  text-align: right;
}

/* 目录 */
.sg-contents {
  display: flex;
  align-items: baseline;
  gap: clamp(1.2rem, 3vw, 2.6rem);
  padding: 0.9rem 0 0.85rem;
  border-top: 2px solid var(--h-border-strong);
  border-bottom: 1px solid var(--h-border);
}

.contents-label {
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.18em;
  color: var(--h-text-3);
}

.toc-list {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 0.45rem clamp(1.4rem, 4vw, 3.2rem);
}

.toc {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.toc-no {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: rgb(var(--h-cyan));
}

.toc-title {
  font-family: var(--sg-serif);
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  transition: color 0.2s ease;
}

.toc-meta {
  overflow: hidden;
  max-width: 11rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--h-text-3);
}

.toc-arrow {
  font-size: 0.85rem;
  color: var(--h-text-3);
  opacity: 0;
  transform: translateX(-3px);
  transition: opacity 0.2s ease, transform 0.2s ease, color 0.2s ease;
}

.toc:hover .toc-title {
  color: rgb(var(--h-cyan));
}

.toc:hover .toc-arrow,
.toc:focus-visible .toc-arrow {
  color: rgb(var(--h-cyan));
  opacity: 1;
  transform: translateX(0);
}

/* 时光胶囊 */
.sg-figures {
  padding-top: clamp(1.8rem, 3vw, 2.4rem);
}

.figures-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.55rem;
  border-bottom: 1px solid var(--h-border);
}

.figures-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

.figures-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(1rem, 3vw, 2.6rem);
}

.figure-stat {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
  padding: 1.1rem 0 0.2rem;
}

.figure-value {
  font-family: var(--sg-serif);
  font-size: clamp(1.9rem, 3.4vw, 2.7rem);
  font-weight: 900;
  line-height: 1;
  letter-spacing: 0;
  font-variant-numeric: tabular-nums;
}

.figure-value i {
  margin-left: 2px;
  font-size: 0.78rem;
  font-style: normal;
  color: var(--h-text-3);
}

.figure-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--h-text-3);
}

.figure-track {
  height: 2px;
  margin-top: 0.2rem;
  background-color: var(--h-fill-2);
}

.figure-track i {
  display: block;
  height: 100%;
  background-color: rgb(var(--h-cyan));
}

/* ---------- 区块 ---------- */
.sg-section,
.sg-split {
  padding-top: clamp(3rem, 6vw, 4.8rem);
}

.sec-head {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.sec-no {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  color: rgb(var(--h-cyan));
}

.sec-title {
  margin: 0;
  font-family: var(--sg-serif);
  font-size: clamp(1.55rem, 2.9vw, 2.15rem);
  font-weight: 900;
  letter-spacing: 0.02em;
}

.sec-rule {
  flex: 1;
  height: 1px;
  background-color: var(--h-border);
}

.sec-note {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

a.sec-note:hover {
  color: var(--h-text-1);
}

/* 分类 */
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 1.1rem;
  margin-bottom: 1.4rem;
}

.filters button {
  padding: 0.2rem 0 0.35rem;
  border: 0;
  border-bottom: 1px solid transparent;
  background: none;
  color: var(--h-text-3);
  font: inherit;
  font-size: 0.82rem;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.filters button:hover {
  color: var(--h-text-1);
}

.filters button.active {
  border-bottom-color: rgb(var(--h-cyan));
  color: rgb(var(--h-cyan));
}

/* 精选 */
.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
  gap: 1.1rem;
  margin-bottom: 1.2rem;
}

.feature {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: 1.35rem 1.3rem 1.25rem;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  color: inherit;
  text-decoration: none;
  transition: transform 0.25s ease, border-color 0.25s ease, background-color 0.25s ease;
}

.feature:hover {
  transform: translateY(-3px);
  border-color: var(--h-border-strong);
}

.feature.primary {
  border-color: rgb(var(--h-cyan) / 0.42);
  background-color: rgb(var(--h-cyan) / 0.1);
  box-shadow: inset 0 3px 0 rgb(var(--h-cyan));
}

.feature-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.7rem;
}

.feature-cat {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgb(var(--h-cyan));
}

.feature-no {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.feature-name {
  font-family: var(--sg-serif);
  font-size: clamp(1.3rem, 2.2vw, 1.65rem);
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: 0.02em;
}

.feature-desc {
  font-size: 0.88rem;
  line-height: 1.7;
  text-wrap: pretty;
  color: var(--h-text-2);
}

.feature-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: auto;
  padding-top: 0.7rem;
  border-top: 1px solid var(--h-border);
}

.feature-tags {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.feature-arrow {
  font-size: 1.05rem;
  color: var(--h-text-3);
  transition: transform 0.2s ease, color 0.2s ease;
}

.feature:hover .feature-arrow {
  color: rgb(var(--h-cyan));
  transform: translate(3px, -3px);
}

/* 文章清单 */
.articles {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--h-border);
}

.article {
  display: grid;
  grid-template-columns: 2.4rem minmax(0, 1fr) auto 1.1rem;
  align-items: center;
  gap: 1.15rem;
  padding: 1.1rem 0.2rem;
  border-bottom: 1px solid var(--h-border);
  color: inherit;
  text-decoration: none;
  transition: background-color 0.22s ease, padding-left 0.22s ease;
}

.article:hover {
  padding-left: 0.8rem;
  background-color: var(--h-fill-1);
}

.article-no {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.article-main {
  min-width: 0;
}

.article-title {
  display: block;
  font-family: var(--sg-serif);
  font-size: 1.18rem;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0.02em;
  transition: color 0.2s ease;
}

.article-desc {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.86rem;
  line-height: 1.65;
  text-wrap: pretty;
  color: var(--h-text-3);
}

.article-tags {
  display: block;
  margin-top: 0.4rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.article-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.2rem;
  font-size: 0.75rem;
  color: var(--h-text-2);
  white-space: nowrap;
}

.article-host {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.article-arrow {
  color: var(--h-text-3);
  transition: transform 0.2s ease, color 0.2s ease;
}

.article:hover .article-title {
  color: rgb(var(--h-cyan));
}

.article:hover .article-arrow {
  color: rgb(var(--h-cyan));
  transform: translate(3px, -3px);
}

.empty {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

/* 关于 + 手记 */
.sg-split {
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
  gap: clamp(2rem, 5vw, 4rem);
}

.about-intro {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.1rem;
}

.about-avatar {
  width: 3.8rem;
  height: 3.8rem;
  object-fit: cover;
  border-radius: 50%;
  border: 1px solid var(--h-border-strong);
  box-shadow: 0 0 0 4px var(--h-fill-1);
}

.about-name {
  margin: 0;
  font-family: var(--sg-serif);
  font-size: 1.3rem;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.about-where {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0.25rem 0 0;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.where-ic {
  width: 0.9rem;
  height: 0.9rem;
  color: rgb(var(--h-cyan));
}

.about-text {
  margin: 0.8rem 0 0;
  font-size: 1.05rem;
  line-height: 1.95;
  text-wrap: pretty;
  color: var(--h-text-2);
}

.about-stats {
  display: flex;
  gap: 2rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--h-border);
}

.about-stats b {
  display: block;
  font-family: var(--sg-serif);
  font-size: 1.9rem;
  font-weight: 900;
  line-height: 1;
  letter-spacing: 0.01em;
}

.about-stats span {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.about-sub {
  margin: 2rem 0 0.6rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  letter-spacing: 0.16em;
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
  padding: 0.65rem 0.2rem;
  color: var(--h-text-2);
  font-size: 0.88rem;
  text-decoration: none;
  transition: color 0.2s ease, padding-left 0.2s ease, background-color 0.2s ease;
}

.socials a:hover {
  padding-left: 0.6rem;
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

.soc-host {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

/* 编辑手记 / 引文 */
.editorial {
  display: flex;
  flex-direction: column;
}

.pull {
  margin: 0;
  padding: 1.6rem 0 1.5rem;
  border-top: 2px solid var(--h-border-strong);
  border-bottom: 1px solid var(--h-border);
}

.pull-mark {
  display: block;
  font-family: var(--sg-serif);
  font-size: 3.6rem;
  font-weight: 900;
  line-height: 0.55;
  color: rgb(var(--h-cyan));
  user-select: none;
}

.pull p {
  margin: 1rem 0 0;
  font-family: var(--sg-serif);
  font-size: clamp(1.35rem, 2.3vw, 1.8rem);
  font-weight: 500;
  line-height: 1.7;
  letter-spacing: 0.02em;
}

.pull cite {
  display: block;
  margin-top: 1rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-style: normal;
  color: var(--h-text-3);
}

.pull-refresh {
  align-self: flex-start;
  margin-top: 1.1rem;
  padding: 0.35rem 0.75rem;
  border: 1px solid var(--h-border);
  background: transparent;
  color: var(--h-text-3);
  font: inherit;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.pull-refresh:hover {
  color: var(--h-text-1);
  border-color: var(--h-border-strong);
}

.pull-refresh.inline {
  margin-left: 0.6rem;
}

.editor-note {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.6rem 1rem;
  margin-top: auto;
  padding-top: 1.4rem;
  border-top: 1px solid var(--h-border);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
}

.note-time {
  font-family: var(--sg-serif);
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--h-text-1);
  font-variant-numeric: tabular-nums;
}

/* GitHub */
.gh-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem clamp(1.2rem, 3vw, 2.6rem);
  margin-top: 1.4rem;
  padding-top: 1rem;
  border-top: 1px solid var(--h-border);
}

.gh-stats > div {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.gh-stats b {
  font-family: var(--sg-serif);
  font-size: 1.6rem;
  font-weight: 900;
  line-height: 1;
  letter-spacing: 0.01em;
  font-variant-numeric: tabular-nums;
}

.gh-stats span {
  font-size: 0.75rem;
  letter-spacing: 0.02em;
  color: var(--h-text-3);
}

.gh-state {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--h-text-3);
}

/* 页脚 */
.sg-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-top: clamp(3rem, 6vw, 4.8rem);
  padding: 2rem 0 1.2rem;
  border-top: 4px double var(--h-border-strong);
}

.foot-brand {
  font-family: var(--sg-serif);
  font-size: 1.5rem;
  font-weight: 900;
  letter-spacing: 0.04em;
}

.foot-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--h-text-3);
  text-align: right;
}

/* ---------- 响应式 ---------- */
@media (max-width: 1000px) {
  .sg-cover {
    grid-template-columns: minmax(0, 1fr);
  }

  .cover-figure {
    max-width: 40rem;
  }
}

@media (max-width: 900px) {
  .sg-split {
    grid-template-columns: minmax(0, 1fr);
    gap: 2.5rem;
  }

  .editor-note {
    margin-top: 1.5rem;
  }
}

@media (max-width: 760px) {
  .sg-contents {
    align-items: stretch;
    flex-direction: column;
    gap: 0.2rem;
  }

  .toc-list {
    flex-direction: column;
    gap: 0;
  }

  .toc {
    padding: 0.55rem 0;
    border-top: 1px solid var(--h-border);
  }

  .toc:first-child {
    border-top: 0;
  }

  .toc-arrow {
    margin-left: auto;
    opacity: 1;
    transform: none;
  }

  .article {
    grid-template-columns: 1.8rem minmax(0, 1fr) 1rem;
    gap: 0.9rem;
  }

  .article-meta {
    display: none;
  }

  .figures-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.4rem 1.6rem;
  }

  .gh-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem 1.6rem;
  }
}

@media (max-width: 560px) {
  .mast-main {
    align-items: flex-start;
    flex-direction: column;
    gap: 0.8rem;
  }

  .mast-side {
    justify-content: space-between;
    width: 100%;
    min-width: 0;
  }

  .mast-loc {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .mast-author {
    display: none;
  }

  .cover-stats {
    gap: 0.8rem 1.6rem;
  }

  .cover-stats dd {
    font-size: 1.02rem;
  }

  .figure-frame {
    box-shadow:
      7px 7px 0 rgb(var(--h-cyan) / 0.06),
      7px 7px 0 1px rgb(var(--h-cyan) / 0.3);
  }

  .fig-meta {
    display: none;
  }

  .about-stats {
    gap: 1.4rem;
  }

  .sg-foot {
    align-items: flex-start;
    flex-direction: column;
  }

  .foot-meta {
    align-items: flex-start;
    text-align: left;
  }
}

/* 触屏：社交圆点与目录条目扩大命中区 */
@media (pointer: coarse) {
  .cover-social {
    width: 2.75rem;
    height: 2.75rem;
  }

  .cover-social:hover {
    transform: none;
  }

  .toc {
    min-height: 2.75rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .type-caret {
    animation: none;
  }

  .figure-frame img,
  .feature,
  .article,
  .socials a,
  .cover-social {
    transition: none;
  }

  .cover-figure:hover img {
    transform: none;
  }
}
</style>
