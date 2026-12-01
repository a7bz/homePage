<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { toggleTheme, theme } from "../composables/useTheme";
import LanguageToggle from "./LanguageToggle.vue";
import AppIcon from "./AppIcon.vue";

const props = defineProps<{ solid?: boolean; withSettings?: boolean }>();
const emit = defineEmits<{ settings: [] }>();

const { t } = useI18n();
</script>

<template>
  <div class="top-controls fixed right-3 top-3 z-40 flex items-center gap-2 sm:right-5 sm:top-5">
    <LanguageToggle :solid="props.solid" />
    <button
      v-if="props.withSettings"
      type="button"
      class="theme-btn"
      :class="{ solid: props.solid }"
      :aria-label="t('settings.title')"
      :title="t('settings.title')"
      @click="emit('settings')"
    >
      <AppIcon name="settings" class="h-4 w-4" />
    </button>
    <button
      type="button"
      class="theme-btn"
      :class="{ solid: props.solid }"
      :aria-label="theme === 'dark' ? t('theme.toLight') : t('theme.toDark')"
      @click="toggleTheme"
    >
      <svg v-if="theme === 'dark'" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" stroke-linejoin="round" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.theme-btn {
  display: grid;
  place-items: center;
  height: 34px;
  width: 34px;
  border: 0;
  border-radius: 8px;
  background-color: #00000040;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  transition: background-color 0.3s, color 0.3s, transform 0.3s, border-color 0.3s;

  &:hover {
    color: #fff;
    background-color: #00000060;
  }

  &:active {
    transform: scale(0.95);
  }

  &.solid {
    border: 1px solid var(--c-border);
    background-color: var(--c-surface);
    color: var(--c-text-2);

    &:hover {
      color: var(--c-text-1);
      border-color: var(--c-border-strong);
      background-color: var(--c-surface-2);
    }
  }
}

@media (max-width: 639px) {
  .top-controls {
    top: max(0.75rem, env(safe-area-inset-top, 0px));
    right: max(0.75rem, env(safe-area-inset-right, 0px));
  }

  .theme-btn {
    height: 40px;
    width: 40px;
  }
}
</style>
