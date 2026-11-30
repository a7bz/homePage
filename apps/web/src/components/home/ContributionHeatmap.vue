<script setup lang="ts">
/**
 * 贡献热力图（展示组件）。
 *
 * 供「极简纸本 / 暖阳杂志」等布局复用：
 * - 完整一年（约 53 周）的网格，带月份与星期标签，不再是截断的小方块
 * - 悬停显示日期与次数气泡（原生 title 作为回退）
 * - 右下角「少/多」图例
 * - 窄屏保持格子可辨识，改为横向滚动
 *
 * 颜色全部取自 `--h-*` token，深浅主题与皮肤自动适配。
 */
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { ContributionDay, ContributionWeek } from "../../composables/useGithubContributions";

const props = withDefaults(
  defineProps<{
    weeks: ContributionWeek[];
    variant?: "minimal" | "sunset";
  }>(),
  { variant: "minimal" },
);

const { t, locale } = useI18n();

const monthLabels = computed(() => {
  const formatter = new Intl.DateTimeFormat(locale.value === "zh" ? "zh-CN" : "en-US", {
    month: "short",
  });
  const out: { label: string; span: number }[] = [];
  let lastMonth = -1;
  for (const week of props.weeks) {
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

const weekLabels = computed(() =>
  locale.value === "zh"
    ? ["", "周一", "", "周三", "", "周五", ""]
    : ["", "Mon", "", "Wed", "", "Fri", ""],
);

const dateFormatter = computed(
  () =>
    new Intl.DateTimeFormat(locale.value === "zh" ? "zh-CN" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
);

function formatDate(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  return Number.isNaN(d.getTime()) ? date : dateFormatter.value.format(d);
}

const gridEl = ref<HTMLElement | null>(null);
const tip = ref<{ left: number; top: number; day: ContributionDay } | null>(null);

function showTip(event: Event, day: ContributionDay) {
  const target = event.currentTarget as HTMLElement | null;
  const host = gridEl.value;
  if (!target || !host) return;
  const cell = target.getBoundingClientRect();
  const base = host.getBoundingClientRect();
  tip.value = {
    left: cell.left - base.left + cell.width / 2,
    top: cell.top - base.top,
    day,
  };
}

function hideTip() {
  tip.value = null;
}

const cellTitle = (day: ContributionDay) =>
  `${formatDate(day.date)} · ${t("github.count", { count: day.count })}`;
</script>

<template>
  <div class="ghm" :class="`ghm--${variant}`">
    <div class="ghm-scroll">
      <div class="ghm-wrap" :style="{ '--cols': weeks.length }">
        <div class="ghm-months" aria-hidden="true">
          <span
            v-for="(m, i) in monthLabels"
            :key="i"
            class="ghm-month"
            :style="{ gridColumn: `span ${m.span}` }"
          >
            {{ m.label }}
          </span>
        </div>

        <div class="ghm-body">
          <div class="ghm-weeks" aria-hidden="true">
            <span v-for="(label, i) in weekLabels" :key="i" class="ghm-week">{{ label }}</span>
          </div>

          <div
            ref="gridEl"
            class="ghm-grid"
            role="img"
            :aria-label="t('github.title')"
            @pointerleave="hideTip"
          >
            <template v-for="(week, wi) in weeks" :key="wi">
              <i
                v-for="day in week"
                :key="day.date"
                class="ghm-cell"
                :class="[`lv-${day.level}`, { 'is-active': tip?.day.date === day.date }]"
                :title="cellTitle(day)"
                @pointerenter="showTip($event, day)"
                @pointermove="showTip($event, day)"
              />
            </template>

            <div
              v-if="tip"
              class="ghm-tip"
              :style="{ left: `${tip.left}px`, top: `${tip.top}px` }"
            >
              <b>{{ t("github.count", { count: tip.day.count }) }}</b>
              <span>{{ formatDate(tip.day.date) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <p class="ghm-swipe">{{ t("github.swipe") }}<span aria-hidden="true"> →</span></p>

    <div class="ghm-legend">
      <span>{{ t("github.less") }}</span>
      <i v-for="lv in [0, 1, 2, 3, 4]" :key="lv" class="ghm-key" :class="`lv-${lv}`" />
      <span>{{ t("github.more") }}</span>
    </div>
  </div>
</template>

<style scoped>
.ghm {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  --ghm-radius: 3px;
}

.ghm--sunset {
  --ghm-radius: 1px;
}

.ghm-scroll {
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: thin;
}

.ghm-swipe {
  display: none;
  margin: 0;
}

.ghm-wrap {
  display: flex;
  flex-direction: column;
  width: 100%;
  --week-label-w: 2.1rem;
  --week-gap: 0.55rem;
}

.ghm-months {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: 3px;
  margin: 0 0 0.45rem calc(var(--week-label-w) + var(--week-gap));
}

.ghm-month {
  overflow: hidden;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  line-height: 1;
  letter-spacing: 0.02em;
  white-space: nowrap;
  color: var(--h-text-3);
}

.ghm-body {
  display: grid;
  grid-template-columns: var(--week-label-w) minmax(0, 1fr);
  gap: var(--week-gap);
  align-items: stretch;
}

.ghm-weeks {
  display: grid;
  grid-template-rows: repeat(7, 1fr);
  gap: 3px;
}

.ghm-week {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  line-height: 1;
  color: var(--h-text-3);
}

.ghm-grid {
  position: relative;
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: repeat(7, auto);
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: 3px;
}

.ghm-cell {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  border-radius: var(--ghm-radius);
  background-color: color-mix(in oklab, rgb(var(--h-cyan)) 14%, var(--h-surface));
  transition: transform 0.12s ease;
}

.ghm-cell:hover,
.ghm-cell.is-active {
  position: relative;
  z-index: 2;
  transform: scale(1.22);
}

.ghm-cell.lv-1 {
  background-color: rgb(var(--h-cyan) / 0.32);
}

.ghm-cell.lv-2 {
  background-color: rgb(var(--h-cyan) / 0.55);
}

.ghm-cell.lv-3 {
  background-color: rgb(var(--h-cyan) / 0.78);
}

.ghm-cell.lv-4 {
  background-color: rgb(var(--h-cyan));
}

.ghm-tip {
  position: absolute;
  z-index: 4;
  display: flex;
  flex-direction: column;
  gap: 0.08rem;
  padding: 0.32rem 0.5rem 0.36rem;
  border: 1px solid var(--h-border-strong);
  border-radius: 6px;
  background-color: var(--h-surface-2);
  box-shadow: 0 10px 24px -12px rgba(0, 0, 0, 0.65);
  white-space: nowrap;
  pointer-events: none;
  transform: translate(-50%, calc(-100% - 8px));
}

.ghm-tip b {
  font-size: 0.78rem;
  font-weight: 650;
  color: var(--h-text-1);
}

.ghm-tip span {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--h-text-3);
}

.ghm-legend {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--h-text-3);
}

.ghm-legend > span:first-child {
  margin-right: 2px;
}

.ghm-legend > span:last-child {
  margin-left: 2px;
}

.ghm-key {
  width: 9px;
  height: 9px;
  border-radius: var(--ghm-radius);
  background-color: color-mix(in oklab, rgb(var(--h-cyan)) 14%, var(--h-surface));
}

.ghm-key.lv-1 {
  background-color: rgb(var(--h-cyan) / 0.32);
}

.ghm-key.lv-2 {
  background-color: rgb(var(--h-cyan) / 0.55);
}

.ghm-key.lv-3 {
  background-color: rgb(var(--h-cyan) / 0.78);
}

.ghm-key.lv-4 {
  background-color: rgb(var(--h-cyan));
}

@media (max-width: 720px) {
  .ghm-wrap {
    --week-label-w: 0px;
    --week-gap: 0px;
    min-width: 40rem;
  }

  .ghm-scroll {
    -webkit-overflow-scrolling: touch;
  }

  .ghm-swipe {
    display: block;
    margin-top: -0.3rem;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    letter-spacing: 0.02em;
    text-align: right;
    color: var(--h-text-3);
  }

  .ghm-body {
    grid-template-columns: minmax(0, 1fr);
  }

  .ghm-weeks {
    display: none;
  }

  .ghm-months {
    margin-left: 0;
  }

  .ghm-months,
  .ghm-grid {
    gap: 2px;
  }

  .ghm-cell:hover,
  .ghm-cell.is-active {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ghm-cell {
    transition: none;
  }
}
</style>
