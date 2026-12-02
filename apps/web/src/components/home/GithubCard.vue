<script setup lang="ts">
/**
 * 首页内嵌 GitHub 贡献热力图（带统计）
 */
import { computed, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useGithubContributions } from "../../composables/useGithubContributions";

const props = defineProps<{ username: string }>();

const { t, locale } = useI18n();
const { weeks, stats, loading, error, loaded, load, refresh } = useGithubContributions(
  () => props.username,
);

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
  <section class="gh" data-reveal>
    <div class="h-panel card">
      <span class="h-glare" />

      <header class="head">
        <span class="h-kicker">
          <svg class="gh-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.1.8.9 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5Z" />
          </svg>
          {{ t("github.title") }}
        </span>

        <div class="head-right">
          <span v-if="props.username" class="user h-mono">@{{ props.username }}</span>
          <span class="legend">
            <span class="legend-label">{{ t("github.less") }}</span>
            <i v-for="lv in [0, 1, 2, 3, 4]" :key="lv" class="cell" :class="`level-${lv}`" />
            <span class="legend-label">{{ t("github.more") }}</span>
          </span>
        </div>
      </header>

      <!-- 加载 / 失败 / 未配置 -->
      <div v-if="loading" class="state">
        <span class="spinner" />
        <span>{{ t("github.loading") }}</span>
      </div>

      <div v-else-if="error && !loaded" class="state">
        <span>{{ t("github.error") }}</span>
        <button type="button" class="retry" @click="refresh">{{ t("github.retry") }}</button>
      </div>

      <div v-else-if="!props.username.trim()" class="state">
        <span>{{ t("github.empty") }}</span>
      </div>

      <template v-else-if="loaded">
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

        <div class="stats">
          <div class="stat">
            <span class="num h-mono">{{ stats.total.toLocaleString() }}</span>
            <span class="lbl">{{ t("github.total") }}</span>
          </div>
          <div class="stat">
            <span class="num h-mono">{{ stats.activeDays }}</span>
            <span class="lbl">{{ t("github.activeDays") }}</span>
          </div>
          <div class="stat">
            <span class="num h-mono">{{ stats.maxDay }}</span>
            <span class="lbl">{{ t("github.maxDay") }}</span>
          </div>
          <div class="stat">
            <span class="num h-mono">{{ stats.rate }}%</span>
            <span class="lbl">{{ t("github.rate") }}</span>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.gh {
  width: min(72rem, 100%);
  margin: 0 auto;
}

.card {
  padding: 1.25rem 1.4rem 1.3rem;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.7rem;
  margin-bottom: 1rem;
}

.gh-icon {
  width: 0.9rem;
  height: 0.9rem;
  color: var(--h-text-2);
}

.head-right {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  flex-wrap: wrap;
}

.user {
  font-size: 0.74rem;
  color: rgb(var(--h-cyan));
}

.legend {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.legend-label {
  margin: 0 3px;
  font-size: 0.66rem;
  color: var(--h-text-3);
}

.legend .cell {
  width: 10px;
  height: 10px;
  flex: 0 0 auto;
  border-radius: 2px;
}

/* ---------- 状态 ---------- */
.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  min-height: 130px;
  font-size: 0.85rem;
  color: var(--h-text-3);
}

.spinner {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 2px solid var(--h-border);
  border-top-color: rgb(var(--h-cyan));
  animation: h-spin 0.9s linear infinite;
}

.retry {
  padding: 0.35rem 0.9rem;
  border-radius: 999px;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  color: var(--h-text-2);
  font-family: inherit;
  font-size: 0.78rem;
  cursor: pointer;
  transition: border-color 0.2s ease, color 0.2s ease;
}

.retry:hover {
  color: var(--h-text-1);
  border-color: var(--h-border-strong);
}

/* ---------- 网格 ---------- */
.scroll {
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
}

.months {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: 3px;
  margin: 0 0 6px calc(var(--week-label-w) + var(--week-gap));
}

.month {
  font-size: 0.66rem;
  line-height: 1;
  color: var(--h-text-3);
  white-space: nowrap;
  overflow: hidden;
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
}

.week {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  font-size: 0.6rem;
  line-height: 1;
  color: var(--h-text-3);
}

.grid {
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: repeat(7, auto);
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: 3px;
}

.cell {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 2px;
  background: var(--h-fill-1);
  transition: transform 0.15s ease;
}

.cell:hover {
  transform: scale(1.3);
}

.cell.level-0 {
  background: var(--h-grid-line);
}

.cell.level-1 {
  background: rgb(var(--h-cyan) / 0.3);
}

.cell.level-2 {
  background: rgb(var(--h-cyan) / 0.52);
}

.cell.level-3 {
  background: rgb(var(--h-violet) / 0.75);
}

.cell.level-4 {
  background: rgb(var(--h-pink));
  box-shadow: 0 0 9px rgb(var(--h-pink) / 0.6);
}

/* ---------- 统计 ---------- */
.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.6rem;
  margin-top: 1.1rem;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 0.7rem 0.4rem;
  border-radius: 0.9rem;
  border: 1px solid var(--h-border);
  background-color: var(--h-fill-1);
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.stat:hover {
  transform: translateY(-2px);
  border-color: var(--h-border-strong);
}

.stat .num {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--h-text-1);
}

.stat .lbl {
  font-size: 0.66rem;
  color: var(--h-text-3);
  text-align: center;
}

@media (max-width: 720px) {
  .grid-wrap {
    --week-label-w: 0px;
    --week-gap: 0px;
    /* 保持格子可辨识，窄屏改为横向滚动 */
    min-width: 40rem;
  }

  .scroll {
    -webkit-overflow-scrolling: touch;
    scroll-snap-type: x proximity;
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

  .month {
    font-size: 0.6rem;
  }

  .cell:hover {
    transform: none;
  }
}

/* 手机端：统计从四列改两列，避免标签被压成竖排 */
@media (max-width: 560px) {
  .card {
    padding: 1.05rem 1.05rem 1.15rem;
  }

  .head {
    gap: 0.5rem;
    margin-bottom: 0.85rem;
  }

  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
    margin-top: 0.9rem;
  }

  .stat {
    padding: 0.6rem 0.4rem;
  }
}
</style>
