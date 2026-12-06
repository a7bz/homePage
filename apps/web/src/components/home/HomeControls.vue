<script setup lang="ts">
/**
 * 通用的语言 / 主题 / 设置控件。
 *
 * 各布局只决定摆放位置与视觉变体：
 * - `text` 极简文字（minimal 侧栏）
 * - `mono` 终端风格（terminal 标题栏）
 * - `pill` 胶囊按钮（sunset 顶部导航）
 */
import { useI18n } from "vue-i18n";
import { toggleTheme, theme } from "../../composables/useTheme";
import { availableLocales, setLocale, type Locale } from "../../i18n";
import AppIcon from "../AppIcon.vue";

const props = defineProps<{ variant?: "text" | "mono" | "pill" }>();
const emit = defineEmits<{ settings: [] }>();

const { t, locale } = useI18n();

function pick(value: Locale) {
  setLocale(value);
}
</script>

<template>
  <div class="controls" :class="`variant-${props.variant ?? 'pill'}`">
    <div class="langs">
      <button
        v-for="opt in availableLocales"
        :key="opt.value"
        type="button"
        class="lang"
        :class="{ active: locale === opt.value }"
        :aria-label="opt.label"
        @click="pick(opt.value)"
      >
        {{ opt.value.toUpperCase() }}
      </button>
    </div>

    <button
      type="button"
      class="ibtn"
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
      class="ibtn"
      :aria-label="t('settings.title')"
      :title="t('settings.title')"
      @click="emit('settings')"
    >
      <AppIcon name="settings" class="ic" />
    </button>
  </div>
</template>

<style scoped>
.controls {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  color: var(--h-text-2);
}

.langs {
  display: inline-flex;
  align-items: center;
  gap: 0.1rem;
}

.lang {
  border: 0;
  padding: 0.22rem 0.3rem;
  background: transparent;
  color: var(--h-text-3);
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  cursor: pointer;
  transition: color 0.2s ease;
}

.lang:hover,
.lang.active {
  color: var(--h-text-1);
}

.ibtn {
  display: grid;
  place-items: center;
  width: 1.9rem;
  height: 1.9rem;
  border: 1px solid transparent;
  border-radius: 0.5rem;
  background: transparent;
  color: var(--h-text-2);
  cursor: pointer;
  transition:
    color 0.2s ease,
    border-color 0.2s ease,
    background-color 0.2s ease;
}

.ibtn:hover {
  color: var(--h-text-1);
  border-color: var(--h-border);
}

.ibtn svg {
  width: 0.95rem;
  height: 0.95rem;
}

.ic {
  width: 0.95rem;
  height: 0.95rem;
}

/* ---------- 变体 ---------- */
.variant-text {
  gap: 0.55rem;
}

.variant-text .lang {
  padding: 0.1rem 0;
}

.variant-text .ibtn {
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 0;
}

.variant-text .ibtn:hover {
  border-color: transparent;
  color: rgb(var(--h-cyan));
}

.variant-mono {
  gap: 0.15rem;
}

.variant-mono .lang {
  color: var(--h-text-3);
}

.variant-mono .lang.active,
.variant-mono .ibtn:hover {
  color: rgb(var(--h-cyan));
}

.variant-mono .ibtn {
  border-radius: 2px;
}

.variant-mono .ibtn:hover {
  border-color: rgb(var(--h-cyan) / 0.45);
  background-color: rgb(var(--h-cyan) / 0.08);
}

.variant-pill {
  padding: 0.22rem;
  border: 1px solid var(--h-border);
  border-radius: 999px;
  background-color: var(--h-fill-1);
}

.variant-pill .ibtn {
  border-radius: 999px;
}

.variant-pill .ibtn:hover {
  background-color: var(--h-fill-2);
}

/* ---------- 手机端：加大点击热区 ---------- */
@media (max-width: 640px) {
  .controls {
    gap: 0.25rem;
  }

  .lang {
    min-width: 2.4rem;
    min-height: 2.75rem;
    padding: 0.5rem 0.4rem;
    font-size: 0.7rem;
  }

  .ibtn,
  .variant-text .ibtn,
  .variant-mono .ibtn {
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 0.7rem;
  }

  .ibtn svg,
  .ic {
    width: 1.05rem;
    height: 1.05rem;
  }

  .variant-text .lang {
    padding: 0.5rem 0.4rem;
  }

  .variant-pill {
    padding: 0.25rem;
  }
}
</style>