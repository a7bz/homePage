<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { availableLocales, setLocale, type Locale } from "../i18n";

defineProps<{ solid?: boolean }>();

const { locale } = useI18n();

function pick(value: Locale) {
  setLocale(value);
}
</script>

<template>
  <div class="lang-toggle" :class="{ solid }">
    <button
      v-for="opt in availableLocales"
      :key="opt.value"
      type="button"
      class="opt"
      :class="{ active: locale === opt.value }"
      @click="pick(opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

<style scoped>
.lang-toggle {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px;
  border-radius: 8px;
  background-color: #00000040;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);

  .opt {
    border: 0;
    padding: 3px 10px;
    border-radius: 6px;
    font-size: 12px;
    font-family: inherit;
    color: rgba(255, 255, 255, 0.65);
    background: transparent;
    cursor: pointer;
    transition: background-color 0.3s, color 0.3s;

    &:hover {
      color: #fff;
    }

    &.active {
      color: #fff;
      background-color: #ffffff26;
    }
  }

  &.solid {
    border: 1px solid var(--c-border);
    background-color: var(--c-surface);

    .opt {
      color: var(--c-text-3);

      &:hover {
        color: var(--c-text-1);
      }

      &.active {
        color: var(--c-text-1);
        background-color: var(--c-surface-2);
      }
    }
  }
}

@media (max-width: 640px) {
  .lang-toggle {
    gap: 2px;
    padding: 2px;

    .opt {
      min-height: 36px;
      padding: 4px 8px;
      font-size: 12px;
    }
  }
}
</style>
