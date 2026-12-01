<script setup lang="ts">
/**
 * 关于区块：站点简介 + 数据统计 + 技术标签
 */
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { Category, Project } from "@homepage/shared";
import { settings } from "../../lib/settings";
import AppIcon from "../AppIcon.vue";

const props = defineProps<{
  projects: Project[];
  categories: Category[];
  socialCount: number;
}>();

const { t } = useI18n();

const stats = computed(() => [
  { num: props.projects.length, label: t("about.statProjects") },
  { num: props.categories.length, label: t("about.statCategories") },
  {
    num: props.projects.filter((p) => p.featured).length,
    label: t("about.statFeatured"),
  },
  { num: props.socialCount, label: t("about.statSocials") },
]);

const techTags = computed(() => {
  const tags = new Set<string>();
  for (const p of props.projects) for (const tag of p.tags) tags.add(tag);
  return Array.from(tags).slice(0, 14);
});
</script>

<template>
  <section id="about" class="about" data-reveal>
    <div class="h-panel card">
      <span class="h-glare" />

      <div class="grid">
        <!-- 简介 -->
        <div class="intro">
          <span class="h-kicker">
            <AppIcon name="compass" class="kicker-icon" />
            {{ t("about.title") }}
          </span>
          <h2 class="headline h-display">{{ t("about.headline") }}</h2>
          <p class="body-text">{{ settings.description || t("message.welcome") }}</p>

          <div v-if="techTags.length" class="tags">
            <span v-for="tag in techTags" :key="tag" class="h-chip">{{ tag }}</span>
          </div>
        </div>

        <!-- 统计 -->
        <div class="stats">
          <div v-for="s in stats" :key="s.label" class="stat">
            <span class="num h-mono">{{ s.num }}</span>
            <span class="lbl">{{ s.label }}</span>
            <i class="stat-line" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about {
  width: min(72rem, 100%);
  margin: 0 auto;
}

.card {
  padding: 1.6rem 1.7rem;
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 1.75rem;
  align-items: start;
}

.kicker-icon {
  width: 0.85rem;
  height: 0.85rem;
  color: rgb(var(--h-violet));
}

.headline {
  margin: 0.45rem 0 0;
  font-size: clamp(1.5rem, 3.2vw, 2rem);
}

.body-text {
  margin: 0.85rem 0 0;
  font-size: 0.9rem;
  line-height: 1.85;
  color: var(--h-text-2);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 1.1rem;
}

.tags .h-chip {
  font-size: 0.68rem;
}

/* ---------- 统计 ---------- */
.stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.7rem;
}

.stat {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 0.95rem 1rem 1.05rem;
  border-radius: 1rem;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  overflow: hidden;
  transition: transform 0.25s ease, border-color 0.25s ease;
}

.stat:hover {
  transform: translateY(-3px);
  border-color: var(--h-border-strong);
}

.stat .num {
  font-size: 1.6rem;
  font-weight: 700;
  line-height: 1;
  color: var(--h-text-1);
}

.stat .lbl {
  font-size: 0.7rem;
  color: var(--h-text-3);
}

.stat-line {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background-image: linear-gradient(90deg, rgb(var(--h-cyan)), rgb(var(--h-violet)));
  transform: scaleX(0.25);
  transform-origin: left;
  transition: transform 0.35s cubic-bezier(0.22, 0.68, 0.32, 1);
}

.stat:hover .stat-line {
  transform: scaleX(1);
}

@media (max-width: 860px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.35rem;
  }

  .card {
    padding: 1.25rem 1.2rem;
  }
}

/* 手机端：统计卡片缩小内边距，避免标签在窄格里挤成竖排 */
@media (max-width: 560px) {
  .card {
    padding: 1.15rem 1.05rem;
  }

  .stats {
    gap: 0.55rem;
  }

  .stat {
    padding: 0.8rem 0.75rem 0.9rem;
  }

  .stat .num {
    font-size: 1.4rem;
  }

  .stat .lbl {
    font-size: 0.66rem;
    line-height: 1.35;
  }
}
</style>
