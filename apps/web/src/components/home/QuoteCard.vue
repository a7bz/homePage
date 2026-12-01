<script setup lang="ts">
/**
 * 一言卡片：可刷新的每日一句
 */
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useHitokoto } from "../../composables/useHitokoto";
import { settings, tracks } from "../../lib/settings";
import AppIcon from "../AppIcon.vue";

const emit = defineEmits<{ openPlayer: [] }>();

const { t } = useI18n();
const { text, from, refresh } = useHitokoto();

const spinning = ref(false);

const musicOk = () => settings.musicEnabled && tracks.length > 0;

async function onRefresh() {
  spinning.value = true;
  await refresh();
  setTimeout(() => (spinning.value = false), 500);
}
</script>

<template>
  <section class="quote" data-reveal>
    <div class="h-panel card">
      <span class="h-glare" />

      <span class="quote-mark">
        <AppIcon name="quote" />
      </span>

      <Transition name="h-fade" mode="out-in">
        <p :key="text" class="text">{{ text || t("hitokoto.loading") }}</p>
      </Transition>

      <footer class="foot">
        <span class="from">— {{ from || t("hitokoto.anonymous") }}</span>
        <div class="actions">
          <button
            type="button"
            class="act"
            :title="t('hitokoto.refresh')"
            :aria-label="t('hitokoto.refresh')"
            @click="onRefresh"
          >
            <AppIcon name="refresh" class="act-icon" :class="{ spinning }" />
          </button>
          <button
            v-if="musicOk()"
            type="button"
            class="act"
            :title="t('hitokoto.openMusic')"
            :aria-label="t('hitokoto.openMusic')"
            @click="emit('openPlayer')"
          >
            <AppIcon name="music" class="act-icon" />
          </button>
        </div>
      </footer>
    </div>
  </section>
</template>

<style scoped>
.quote {
  width: min(72rem, 100%);
  margin: 0 auto;
}

.card {
  position: relative;
  padding: 1.6rem 1.7rem 1.25rem;
}

.quote-mark {
  position: absolute;
  top: 1.15rem;
  right: 1.35rem;
  color: rgb(var(--h-cyan) / 0.28);
}

.quote-mark svg {
  width: 1.9rem;
  height: 1.9rem;
}

.text {
  margin: 0;
  max-width: 46rem;
  font-size: clamp(1rem, 2vw, 1.22rem);
  line-height: 1.85;
  font-weight: 500;
  color: var(--h-text-1);
  letter-spacing: 0.005em;
}

.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.1rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--h-border);
}

.from {
  font-size: 0.78rem;
  color: var(--h-text-3);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.actions {
  display: flex;
  gap: 0.4rem;
  flex-shrink: 0;
}

.act {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.65rem;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  color: var(--h-text-2);
  cursor: pointer;
  transition:
    transform 0.22s ease,
    color 0.22s ease,
    border-color 0.22s ease,
    background-color 0.22s ease;
}

.act-icon {
  width: 0.95rem;
  height: 0.95rem;
}

.act:hover {
  transform: translateY(-2px);
  color: rgb(var(--h-cyan));
  border-color: rgb(var(--h-cyan) / 0.5);
  background-color: rgb(var(--h-cyan) / 0.1);
}

.act-icon.spinning {
  animation: h-spin 0.7s cubic-bezier(0.4, 0, 0.2, 1);
}

.h-fade-enter-active,
.h-fade-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.h-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.h-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* 手机端：收紧留白，出处允许换行，操作按钮放大到易点按尺寸 */
@media (max-width: 560px) {
  .card {
    padding: 1.15rem 1.1rem 1rem;
  }

  .quote-mark {
    top: 0.85rem;
    right: 0.9rem;
  }

  .quote-mark svg {
    width: 1.5rem;
    height: 1.5rem;
  }

  .text {
    font-size: 1rem;
    line-height: 1.75;
  }

  .foot {
    gap: 0.6rem;
    margin-top: 0.9rem;
    padding-top: 0.7rem;
  }

  .from {
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
    overflow-wrap: anywhere;
    line-height: 1.45;
  }

  .act {
    width: 2.4rem;
    height: 2.4rem;
  }
}
</style>
