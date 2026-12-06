<script setup lang="ts">
/**
 * 项目展示：分类筛选 + 玻璃卡片网格
 */
import { computed, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { Category, Project } from "@homepage/shared";
import { resolveMediaUrl } from "../../lib/media";
import AppIcon from "../AppIcon.vue";

const props = defineProps<{
  groups: { category: Category | null; items: Project[] }[];
}>();

const { t } = useI18n();

const active = ref<string>("all");

const categories = computed(() => {
  const cats = props.groups.filter((g) => g.category).map((g) => g.category as Category);
  return [{ id: "all", name: t("projects.all"), icon: "grid" }, ...cats];
});

const list = computed(() => {
  const sorted = props.groups
    .flatMap((g) => g.items)
    .slice()
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort - b.sort);
  if (active.value === "all") return sorted;
  return sorted.filter((p) => p.categoryId === active.value);
});

const count = computed(() => list.value.length);

/** 图标：优先用后台配置的图标，否则抓取站点 favicon */
function iconFor(p: Project): string {
  if (p.icon) return resolveMediaUrl(p.icon);
  try {
    const host = new URL(p.url).hostname;
    return `https://www.google.com/s2/favicons?domain=${host}&sz=64`;
  } catch {
    return "";
  }
}

/** favicon 加载失败的记录：回退到默认图标，避免出现空白方块 */
const brokenIcons = reactive(new Set<string>());

function markBroken(src: string) {
  brokenIcons.add(src);
}

function hasIcon(p: Project): boolean {
  const src = iconFor(p);
  return Boolean(src) && !brokenIcons.has(src);
}
</script>

<template>
  <section class="projects" data-reveal>
    <!-- 标题栏 -->
    <header class="head">
      <div class="head-left">
        <span class="h-kicker">
          <AppIcon name="grid" class="kicker-icon" />
          {{ t("projects.title") }}
        </span>
        <h2 class="head-title h-display">{{ t("projects.headline") }}</h2>
      </div>
      <span class="count-chip h-chip h-mono">{{ count }} {{ t("projects.unit") }}</span>
    </header>

    <!-- 分类筛选 -->
    <div v-if="categories.length > 1" class="filters" role="tablist">
      <button
        v-for="cat in categories"
        :key="cat.id"
        type="button"
        role="tab"
        class="filter"
        :class="{ active: active === cat.id }"
        :aria-selected="active === cat.id"
        @click="active = cat.id"
      >
        <AppIcon :name="cat.icon" class="filter-icon" />
        <span>{{ cat.name }}</span>
      </button>
    </div>

    <!-- 卡片网格 -->
    <div v-if="count" class="grid">
      <a
        v-for="(p, i) in list"
        :key="p.id"
        :href="p.url"
        target="_blank"
        rel="noopener"
        class="card h-panel"
        :style="{ '--reveal-delay': `${Math.min(i, 8) * 0.06}s` }"
        data-reveal
      >
        <span class="h-glare" />
        <span class="card-inner">
          <span class="card-top">
            <span class="icon-tile">
              <img
                v-if="hasIcon(p)"
                :src="iconFor(p)"
                class="icon-img"
                :alt="p.name"
                loading="lazy"
                @error="markBroken(iconFor(p))"
              />
              <AppIcon v-else name="link" class="icon-svg" />
            </span>
            <span v-if="p.featured" class="featured">
              <AppIcon name="star" class="star-icon" />
              {{ t("projects.featured") }}
            </span>
          </span>

          <span class="card-name">{{ p.name }}</span>
          <span v-if="p.description" class="card-desc">{{ p.description }}</span>

          <span v-if="p.tags.length" class="card-tags">
            <span v-for="tag in p.tags.slice(0, 3)" :key="tag" class="h-chip">{{ tag }}</span>
          </span>

          <span class="card-foot">
            <span class="visit">{{ t("projects.visit") }}</span>
            <AppIcon name="external" class="foot-icon" />
          </span>
        </span>
      </a>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty h-panel">
      <span class="empty-text h-mono">{{ t("projects.empty") }}</span>
    </div>
  </section>
</template>

<style scoped>
.projects {
  width: min(72rem, 100%);
  margin: 0 auto;
}

.head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.35rem;
}

.head-left {
  min-width: 0;
}

.kicker-icon {
  width: 0.85rem;
  height: 0.85rem;
  color: rgb(var(--h-cyan));
}

.head-title {
  margin: 0.4rem 0 0;
  font-size: clamp(1.5rem, 3.4vw, 2.1rem);
}

.count-chip {
  flex-shrink: 0;
  font-size: 0.72rem;
}

/* ---------- 筛选 ---------- */
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 1.5rem;
}

.filter {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.44rem 0.85rem;
  border-radius: 999px;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  color: var(--h-text-2);
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease,
    background-color 0.2s ease,
    box-shadow 0.2s ease;
}

.filter-icon {
  width: 0.9rem;
  height: 0.9rem;
  opacity: 0.85;
}

.filter:hover {
  transform: translateY(-2px);
  color: var(--h-text-1);
  border-color: var(--h-border-strong);
}

.filter.active {
  color: var(--h-on-accent);
  border-color: transparent;
  background-image: linear-gradient(120deg, rgb(var(--h-cyan)), rgb(var(--h-violet)));
  box-shadow: 0 10px 26px -14px rgb(var(--h-violet) / 0.9);
}

/* ---------- 网格 ---------- */
.grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
}

.card {
  display: block;
  text-decoration: none;
  color: inherit;
  /* 卡片是页面上数量最多的玻璃面板；对每张卡片做 24px 背景模糊会让滚动时重复重绘，
     这里单独用更小的半径，外观差别很小但开销低很多 */
  backdrop-filter: blur(10px) saturate(140%);
  -webkit-backdrop-filter: blur(10px) saturate(140%);
  transition:
    transform 0.35s cubic-bezier(0.22, 0.68, 0.32, 1),
    border-color 0.3s ease,
    box-shadow 0.3s ease;
}

.card:hover {
  transform: translateY(-5px);
  border-color: rgb(var(--h-cyan) / 0.45);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    0 28px 60px -30px rgb(var(--h-cyan) / 0.55);
}

.card-inner {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  height: 100%;
  padding: 1.05rem 1.15rem 0.95rem;
}

.card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.6rem;
}

.icon-tile {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  border-radius: 0.85rem;
  border: 1px solid var(--h-border);
  background-image: linear-gradient(
    145deg,
    rgb(var(--h-cyan) / 0.22),
    rgb(var(--h-violet) / 0.16)
  );
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
  overflow: hidden;
}

.icon-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.icon-svg {
  width: 1.2rem;
  height: 1.2rem;
  color: var(--h-text-1);
}

.featured {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.16rem 0.5rem;
  border-radius: 999px;
  border: 1px solid rgb(var(--h-lime) / 0.4);
  background-color: rgb(var(--h-lime) / 0.12);
  color: rgb(var(--h-lime));
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.star-icon {
  width: 0.7rem;
  height: 0.7rem;
}

.card-name {
  font-size: 1rem;
  font-weight: 650;
  color: var(--h-text-1);
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-desc {
  font-size: 0.78rem;
  line-height: 1.55;
  color: var(--h-text-3);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.4em;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.28rem;
}

.card-tags .h-chip {
  font-size: 0.62rem;
  padding: 0.14rem 0.45rem;
}

.card-foot {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  margin-top: auto;
  padding-top: 0.5rem;
  border-top: 1px solid var(--h-border);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--h-text-3);
  transition: color 0.25s ease;
}

.foot-icon {
  width: 0.8rem;
  height: 0.8rem;
  transition: transform 0.25s cubic-bezier(0.22, 0.68, 0.32, 1);
}

.card:hover .card-foot {
  color: rgb(var(--h-cyan));
}

.card:hover .foot-icon {
  transform: translate(2px, -2px);
}

/* ---------- 空态 ---------- */
.empty {
  display: grid;
  place-items: center;
  gap: 0.6rem;
  min-height: 7rem;
  padding: 2rem 1rem;
}

/* 一条短横线作为占位符，替代大片空白带来的「页面坏了」错觉 */
.empty::before {
  content: "";
  width: 2rem;
  height: 2px;
  border-radius: 999px;
  background-color: var(--h-border-strong);
}

.empty-text {
  font-size: 0.85rem;
  color: var(--h-text-3);
}

@media (max-width: 640px) {
  .grid {
    grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr));
    gap: 0.75rem;
  }

  .card-inner {
    padding: 0.85rem 0.9rem 0.8rem;
  }

  .icon-tile {
    width: 2.1rem;
    height: 2.1rem;
  }
}

@media (max-width: 900px), (pointer: coarse) {
  .card {
    backdrop-filter: blur(6px) saturate(130%);
    -webkit-backdrop-filter: blur(6px) saturate(130%);
  }
}
</style>
