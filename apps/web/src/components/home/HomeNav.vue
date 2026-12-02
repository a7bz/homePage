<script setup lang="ts">
/**
 * 顶部导航：品牌标识 + 锚点 + 主题 / 语言 / 设置
 */
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { toggleTheme, theme } from "../../composables/useTheme";
import { availableLocales, setLocale, type Locale } from "../../i18n";
import { settings, DEFAULT_FAVICON } from "../../lib/settings";
import { resolveMediaUrl } from "../../lib/media";
import AppIcon from "../AppIcon.vue";

defineProps<{ solid?: boolean }>();

const emit = defineEmits<{ settings: [] }>();

const { t, locale } = useI18n();

const scrolled = ref(false);
const progress = ref(0);

/** 品牌位图标：优先站点图标，其次内置 logo */
const brandIcon = computed(
  () => resolveMediaUrl(settings.favicon) || resolveMediaUrl(settings.avatar) || DEFAULT_FAVICON,
);

const links = [
  { id: "top", key: "nav.home" },
  { id: "projects", key: "nav.projects" },
  { id: "about", key: "nav.about" },
];

let scrollRaf = 0;

/** 把多次 scroll 事件合并到一帧，避免频繁读取 scrollHeight 触发布局 */
function update() {
  scrollRaf = 0;
  const y = window.scrollY;
  scrolled.value = y > 24;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.value = max > 0 ? Math.min(100, (y / max) * 100) : 0;
}

function onScroll() {
  if (!scrollRaf) scrollRaf = requestAnimationFrame(update);
}

onMounted(() => {
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", update, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", update);
  if (scrollRaf) cancelAnimationFrame(scrollRaf);
});

function pick(value: Locale) {
  setLocale(value);
}

function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
</script>

<template>
  <header class="nav" :class="{ solid, scrolled }">
    <div class="nav-inner">
      <!-- 品牌 -->
      <button type="button" class="brand" @click="go('top')">
        <span class="brand-mark">
          <img class="mark-img" :src="brandIcon" :alt="settings.siteName || 'home'" />
        </span>
        <span class="brand-text">
          <span class="brand-name">{{ settings.siteName || "Portfolio" }}</span>
          <span class="brand-sub h-mono">{{ settings.author || "dev" }}</span>
        </span>
      </button>

      <!-- 锚点 -->
      <nav class="links" aria-label="primary">
        <button v-for="l in links" :key="l.id" type="button" class="link" @click="go(l.id)">
          {{ t(l.key) }}
        </button>
      </nav>

      <!-- 操作 -->
      <div class="actions">
        <div class="lang">
          <button
            v-for="opt in availableLocales"
            :key="opt.value"
            type="button"
            class="lang-opt"
            :class="{ active: locale === opt.value }"
            :aria-label="opt.label"
            :aria-pressed="locale === opt.value"
            @click="pick(opt.value)"
          >
            {{ opt.value.toUpperCase() }}
          </button>
        </div>

        <button
          type="button"
          class="icon-btn"
          :aria-label="theme === 'dark' ? t('theme.toLight') : t('theme.toDark')"
          :title="theme === 'dark' ? t('theme.toLight') : t('theme.toDark')"
          @click="toggleTheme"
        >
          <svg v-if="theme === 'dark'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
          </svg>
        </button>

        <button
          type="button"
          class="icon-btn"
          :aria-label="t('settings.title')"
          :title="t('settings.title')"
          @click="emit('settings')"
        >
          <AppIcon name="settings" class="btn-icon" />
        </button>
      </div>
    </div>

    <!-- 阅读进度 -->
    <span class="progress">
      <i class="progress-bar" :style="{ width: `${progress}%` }" />
    </span>
  </header>
</template>

<style scoped>
.nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 45;
  transition: background-color 0.35s ease, border-color 0.35s ease;
  border-bottom: 1px solid transparent;
}

.nav.scrolled,
.nav.solid {
  border-bottom-color: var(--h-border);
  background-color: color-mix(in oklab, var(--h-surface) 72%, transparent);
  backdrop-filter: blur(20px) saturate(150%);
  -webkit-backdrop-filter: blur(20px) saturate(150%);
}

.nav-inner {
  width: min(72rem, 100%);
  margin: 0 auto;
  padding: 0.7rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

/* ---------- 品牌 ---------- */
.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0;
  border: 0;
  background: transparent;
  font-family: inherit;
  color: inherit;
  cursor: pointer;
  min-width: 0;
}

.brand-mark {
  position: relative;
  display: grid;
  place-items: center;
  width: 1.85rem;
  height: 1.85rem;
  flex-shrink: 0;
  border-radius: 0.6rem;
  background-image: linear-gradient(135deg, rgb(var(--h-cyan)), rgb(var(--h-violet)));
  box-shadow: 0 8px 22px -10px rgb(var(--h-cyan) / 0.9);
  overflow: hidden;
}

.mark-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: inherit;
}

.brand-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  line-height: 1.15;
}

.brand-name {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--h-text-1);
  max-width: 9rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.brand-sub {
  font-size: 0.62rem;
  color: var(--h-text-3);
}

/* ---------- 锚点 ---------- */
.links {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  margin-left: auto;
}

.link {
  padding: 0.35rem 0.7rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--h-text-2);
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.link:hover {
  color: var(--h-text-1);
  background-color: var(--h-fill-1);
}

/* ---------- 操作 ---------- */
.actions {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-left: 0.4rem;
}

.lang {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
}

.lang-opt {
  padding: 0.2rem 0.5rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--h-text-3);
  font-family: var(--font-mono);
  font-size: 0.62rem;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.lang-opt:hover {
  color: var(--h-text-1);
}

.lang-opt.active {
  color: var(--h-on-accent);
  background-image: linear-gradient(120deg, rgb(var(--h-cyan)), rgb(var(--h-violet)));
}

.icon-btn {
  display: grid;
  place-items: center;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 0.65rem;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  color: var(--h-text-2);
  cursor: pointer;
  transition:
    transform 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease,
    background-color 0.2s ease;
}

.icon-btn svg {
  width: 1rem;
  height: 1rem;
}

.btn-icon {
  width: 1rem;
  height: 1rem;
}

.icon-btn:hover {
  transform: translateY(-2px);
  color: var(--h-text-1);
  border-color: var(--h-border-strong);
  background-color: var(--h-fill-2);
}

@media (max-width: 860px) {
  .links {
    display: none;
  }

  .actions {
    margin-left: auto;
  }

  .brand-sub {
    display: none;
  }
}

@media (max-width: 640px) {
  .nav-inner {
    gap: 0.5rem;
    padding: calc(0.55rem + env(safe-area-inset-top, 0px)) 0.8rem 0.55rem;
  }

  .brand {
    gap: 0.5rem;
  }

  .icon-btn {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 0.7rem;
  }

  .lang {
    gap: 1px;
    padding: 2px;
  }

  .lang-opt {
    min-width: 1.9rem;
    padding: 0.42rem 0.35rem;
    font-size: 0.66rem;
  }
}

@media (max-width: 480px) {
  .nav-inner {
    padding: calc(0.6rem + env(safe-area-inset-top, 0px)) 0.85rem 0.6rem;
  }

  .brand-name {
    max-width: 6rem;
    font-size: 0.8rem;
  }
}

/* 极窄屏（如 320px）：只保留品牌图标，保证右侧操作区完整可点 */
@media (max-width: 380px) {
  .brand-text {
    display: none;
  }
}

/* ---------- 阅读进度 ---------- */
.progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  overflow: hidden;
  pointer-events: none;
}

.progress-bar {
  display: block;
  height: 100%;
  background-image: linear-gradient(90deg, rgb(var(--h-cyan)), rgb(var(--h-violet)), rgb(var(--h-pink)));
  box-shadow: 0 0 12px rgb(var(--h-cyan) / 0.7);
  transition: width 0.1s linear;
}
</style>
