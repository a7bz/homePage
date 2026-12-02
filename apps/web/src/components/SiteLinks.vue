<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { Category, Project } from "@homepage/shared";
import SiteCard from "./SiteCard.vue";
import AppIcon from "./AppIcon.vue";

const props = defineProps<{
  groups: { category: Category | null; items: Project[] }[];
}>();

const { t } = useI18n();

const flat = computed(() => props.groups);

/* 每页 6 个（2 行 × 3 列，同参考项目），横向翻页 */
const PER_PAGE = 6;
const page = ref(0);

const pages = computed(() => {
  const items = flat.value.flatMap((g) => g.items);
  const out: Project[][] = [];
  for (let i = 0; i < items.length; i += PER_PAGE) out.push(items.slice(i, i + PER_PAGE));
  return out;
});

const pageEls = ref<HTMLElement[]>([]);

function scrollTo(i: number) {
  const el = pageEls.value[i];
  if (el) el.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
}

function go(i: number) {
  page.value = i;
  scrollTo(i);
}

function onScroll(e: Event) {
  const el = e.target as HTMLElement;
  const ratio = el.scrollLeft / Math.max(el.scrollWidth - el.clientWidth, 1);
  page.value = Math.round(ratio * Math.max(pages.value.length - 1, 0));
}
</script>

<template>
  <div v-if="pages.length" class="links">
    <div class="line">
      <AppIcon name="link" class="line-icon" />
      <span class="title">{{ t("projects.title") }}</span>
    </div>

    <!-- 网站列表（按页横向滑动，同参考项目 Swiper 布局） -->
    <div class="viewport" @scroll.passive="onScroll">
      <div class="track">
        <div
          v-for="(items, pi) in pages"
          :key="pi"
          :ref="(el) => (pageEls[pi] = el as HTMLElement)"
          class="page"
        >
          <SiteCard v-for="p in items" :key="p.id" :project="p" class="item" />
        </div>
      </div>
    </div>

    <!-- 分页指示条 -->
    <div v-if="pages.length > 1" class="pagination">
      <div
        v-for="(_, i) in pages"
        :key="i"
        class="bullet"
        :class="{ active: page === i }"
        @click="go(i)"
      />
    </div>
  </div>
</template>

<style scoped>
.links {
  animation: fade 0.5s;

  .line {
    margin: 2rem 0.25rem 1rem;
    display: flex;
    align-items: center;

    .line-icon {
      width: 1.25rem;
      height: 1.25rem;
      color: rgba(255, 255, 255, 0.9);
      filter: drop-shadow(0 0 5px #00000050);
    }

    .title {
      margin-left: 0.5rem;
      font-size: 1.15rem;
      color: #fff;
      text-shadow: 0 0 5px #00000050;
    }
  }

  .viewport {
    /* 左右各外扩 10px，避免卡片 hover 缩放被裁切（同参考项目 swiper 负边距） */
    margin: 0 -10px;
    padding: 5px 10px 0;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .track {
    display: flex;
  }

  .page {
    flex: 0 0 100%;
    scroll-snap-align: start;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.25rem;
    align-content: start;
    /* 固定两行高度（同参考项目 link-all 220px），页数少时也保持一致视觉 */
    height: 220px;

    .item {
      height: 100px;
    }

    @media (min-width: 721px) and (max-width: 820px) {
      .item :deep(.name) {
        display: none;
      }
    }

    @media (max-width: 720px) {
      /* 每页 6 个固定 2 行 × 3 列（同参考项目），改成 2 列会让最后两个被裁掉 */
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.75rem;
      height: 180px;

      .item {
        height: 80px;
      }
    }

    @media (max-width: 460px) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  /* 手机端不需要为 hover 缩放留外扩，去掉后下一页不会露一条边 */
  @media (max-width: 720px) {
    .viewport {
      margin: 0;
      padding: 5px 0 0;
    }
  }

  .pagination {
    margin-top: 0.7rem;
    display: flex;
    align-items: center;
    justify-content: center;

    .bullet {
      width: 20px;
      height: 4px;
      margin: 0 4px;
      border-radius: 4px;
      background-color: #fff;
      opacity: 0.2;
      cursor: pointer;
      transition: opacity 0.3s;

      &.active,
      &:hover {
        opacity: 1;
      }
    }
  }
}
</style>
