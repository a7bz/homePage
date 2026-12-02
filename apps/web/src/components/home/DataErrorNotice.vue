<script setup lang="ts">
/**
 * 站点数据（项目 / 分类 / 社交）加载失败时的通用提示。
 *
 * 各布局的排版差异很大，所以这里只做一层中性的内联提示 + 重试按钮，
 * 由调用方决定插在哪个位置，避免把空状态误判成「没有数据」。
 */
import { ref } from "vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const props = defineProps<{ retry?: () => Promise<unknown> | unknown }>();
const pending = ref(false);

async function handleRetry() {
  if (pending.value) return;
  pending.value = true;
  try {
    await props.retry?.();
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <div class="data-error" role="status">
    <span class="data-error-text">{{ t("projects.loadFailed") }}</span>
    <button type="button" class="data-error-btn" :disabled="pending" @click="handleRetry">
      {{ pending ? "…" : t("projects.retry") }}
    </button>
  </div>
</template>

<style scoped>
.data-error {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  width: 100%;
  padding: 0.9rem 1rem;
  border: 1px dashed var(--c-border);
  border-radius: 0.75rem;
  font-size: 0.8rem;
  color: var(--c-text-3);
}

.data-error-text {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  line-height: 1.4;
}

.data-error-btn {
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  border: 1px solid var(--c-border);
  background: var(--c-surface);
  color: var(--c-text-2);
  font-family: inherit;
  font-size: 0.76rem;
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease;
}

.data-error-btn:hover:not(:disabled) {
  border-color: var(--c-text-3);
  color: var(--c-text-1);
}

.data-error-btn:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
