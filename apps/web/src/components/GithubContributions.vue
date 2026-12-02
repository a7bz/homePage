<script setup lang="ts">
import { computed, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useGithubContributions } from "../composables/useGithubContributions";

const props = defineProps<{ username: string }>();

const { t, locale } = useI18n();
const { weeks, stats, loading, error, loaded, load, refresh } = useGithubContributions(
  () => props.username,
);

/* 每列（周）的月份标签：标签跨到下一个月份开始前，避免窄屏互相重叠 */
const monthLabels = computed(() => {
  const formatter = new Intl.DateTimeFormat(locale.value === "zh" ? "zh-CN" : "en-US", {
    month: "short",
  });
  const out: { label: string; span: number }[] = [];
  let lastMonth = -1;
  for (const week of weeks.value) {
    const first = week[0];
    if (!first) continue;
    const date = new Date(`${first.date}T00:00:00`);
    const month = date.getMonth();
    if (month !== lastMonth) {
      out.push({ label: formatter.format(date), span: 1 });
      lastMonth = month;
    } else {
      out[out.length - 1].span += 1;
    }
  }
  return out;
});

/* 星期标签（与网格行对应，仅显示一/三/五） */
const weekLabels = computed(() => {
  const zh = ["", "周一", "", "周三", "", "周五", ""];
  const en = ["", "Mon", "", "Wed", "", "Fri", ""];
  return locale.value === "zh" ? zh : en;
});

function formatDate(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat(locale.value === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

onMounted(load);
watch(() => props.username, load);
</script>

<template>
  <div class="gh">
    <!-- 加载中 -->
    <div v-if="loading" class="state">
      <span class="spinner" />
      <span>{{ t("github.loading") }}</span>
    </div>

    <!-- 失败 -->
    <div v-else-if="error && !loaded" class="state">
      <span>{{ t("github.error") }}</span>
      <button type="button" class="retry" @click="refresh">{{ t("github.retry") }}</button>
    </div>

    <!-- 未配置用户名 -->
    <div v-else-if="!props.username.trim()" class="state">
      <span>{{ t("github.empty") }}</span>
    </div>

    <template v-else-if="loaded">
      <!-- 图例 -->
      <div class="head">
        <span class="user">
          <svg class="gh-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.1.8.9 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5Z" />
          </svg>
          {{ props.username }}
        </span>
        <span class="legend">
          <span class="legend-label">{{ t("github.less") }}</span>
          <i v-for="lv in [0, 1, 2, 3, 4]" :key="lv" class="cell" :class="`level-${lv}`" />
          <span class="legend-label">{{ t("github.more") }}</span>
        </span>
      </div>

      <!-- 贡献格子 -->
      <div class="scroll">
        <div class="grid-wrap" :style="{ '--cols': weeks.length }">
          <div class="months">
            <span
              v-for="(m, i) in monthLabels"
              :key="i"
              class="month"
              :style="{ gridColumn: `span ${m.span}` }"
            >
              {{ m.label }}
            </span>
          </div>
          <div class="body">
            <div class="weeks">
              <span v-for="(label, i) in weekLabels" :key="i" class="week">{{ label }}</span>
            </div>
            <div class="grid">
              <template v-for="(week, wi) in weeks" :key="wi">
                <i
                  v-for="day in week"
                  :key="day.date"
                  class="cell"
                  :class="`level-${day.level}`"
                  :title="`${formatDate(day.date)} · ${t('github.count', { count: day.count })}`"
                />
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- 统计 -->
      <div class="stats">
        <div class="stat">
          <span class="num">{{ stats.total.toLocaleString() }}</span>
          <span class="lbl">{{ t("github.total") }}</span>
        </div>
        <div class="stat">
          <span class="num">{{ stats.activeDays }}</span>
          <span class="lbl">{{ t("github.activeDays") }}</span>
        </div>
        <div class="stat">
          <span class="num">{{ stats.maxDay }}</span>
          <span class="lbl">{{ t("github.maxDay") }}</span>
        </div>
        <div class="stat">
          <span class="num">{{ stats.rate }}%</span>
          <span class="lbl">{{ t("github.rate") }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.gh {
  width: 100%;
  color: #fff;

  .state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.8rem;
    min-height: 160px;
    font-size: 0.9rem;
    color: rgba(255, 255, 255, 0.7);

    .spinner {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 3px solid rgba(255, 255, 255, 0.15);
      border-top-color: #fff;
      animation: spin 1s linear infinite;
    }

    .retry {
      border: 0;
      border-radius: 6px;
      padding: 6px 14px;
      font-family: inherit;
      font-size: 0.85rem;
      color: #fff;
      background: #ffffff26;
      cursor: pointer;
      transition: background-color 0.3s;

      &:hover {
        background: #ffffff3d;
      }
    }
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin-bottom: 0.9rem;

    .user {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.95rem;
      color: rgba(255, 255, 255, 0.92);

      .gh-icon {
        width: 1.1rem;
        height: 1.1rem;
      }
    }

    .legend {
      display: inline-flex;
      align-items: center;
      gap: 4px;

      .legend-label {
        margin: 0 4px;
        font-size: 0.72rem;
        color: rgba(255, 255, 255, 0.55);
      }

      /* 图例中的格子固定尺寸，不参与网格自适应 */
      .cell {
        width: 12px;
        height: 12px;
        flex: 0 0 auto;
      }
    }
  }

  .scroll {
    /* 桌面端单元格自适应铺满；窄屏设了最小尺寸，超出时才横向滑动 */
    overflow-x: auto;
    padding-bottom: 4px;
    scrollbar-width: thin;
  }

  .grid-wrap {
    display: flex;
    flex-direction: column;
    width: 100%;
    --week-label-w: 22px;
    --week-gap: 5px;
    --cell-min: 0px;
  }

  .months {
    display: grid;
    grid-template-columns: repeat(var(--cols), minmax(var(--cell-min), 1fr));
    gap: 3px;
    margin: 0 0 6px calc(var(--week-label-w) + var(--week-gap));

    .month {
      font-size: 0.68rem;
      line-height: 1;
      color: rgba(255, 255, 255, 0.55);
      white-space: nowrap;
      /* 标签可跨列，超出部分裁剪，避免与下个月标签重叠 */
      overflow: hidden;
    }
  }

  .body {
    display: grid;
    grid-template-columns: var(--week-label-w) minmax(0, 1fr);
    gap: var(--week-gap);
    align-items: stretch;
  }

  .weeks {
    display: grid;
    grid-template-rows: repeat(7, 1fr);
    gap: 3px;

    .week {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      font-size: 0.62rem;
      line-height: 1;
      color: rgba(255, 255, 255, 0.5);
    }
  }

  .grid {
    display: grid;
    grid-auto-flow: column;
    grid-template-rows: repeat(7, auto);
    grid-template-columns: repeat(var(--cols), minmax(var(--cell-min), 1fr));
    gap: 3px;
  }

  .cell {
    width: 100%;
    aspect-ratio: 1;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.06);
    transition: transform 0.15s;

    &:hover {
      transform: scale(1.25);
    }

    &.level-0 {
      background: rgba(255, 255, 255, 0.06);
    }

    &.level-1 {
      background: rgba(147, 178, 255, 0.3);
    }

    &.level-2 {
      background: rgba(147, 178, 255, 0.5);
    }

    &.level-3 {
      background: rgba(147, 178, 255, 0.72);
    }

    &.level-4 {
      background: #93b2ff;
      box-shadow: 0 0 8px rgba(147, 178, 255, 0.35);
    }
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.5rem;
    margin-top: 1.1rem;

    .stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      padding: 0.6rem 0.4rem;
      border-radius: 8px;
      background: #ffffff14;

      .num {
        font-size: 1.1rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }

      .lbl {
        font-size: 0.7rem;
        color: rgba(255, 255, 255, 0.6);
        text-align: center;
      }
    }
  }

  @media (max-width: 480px) {
    .stats .stat .num {
      font-size: 0.98rem;
    }
  }

  /* 窄屏：隐藏星期标签、间隙收窄，把空间让给格子（仍完全自适应，无滚动条） */
  @media (max-width: 720px) {
    .grid-wrap {
      --week-label-w: 0px;
      --week-gap: 0px;
    }

    .body {
      grid-template-columns: minmax(0, 1fr);
    }

    .weeks {
      display: none;
    }

    .months {
      margin-left: 0;
    }

    .months,
    .grid {
      gap: 2px;
    }

    /* 触屏无 hover，去掉缩放避免误触抖动 */
    .cell:hover {
      transform: none;
    }
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
